import { create } from "zustand";
import api from "../utils/api";
import { deriveMasterKey, encryptEntry, decryptEntry } from "../utils/crypto";

export const useVaultStore = create((set, get) => {
  // Bind Axios helper to get state dynamically
  api.getState = () => get();

  return {
    user: JSON.parse(localStorage.getItem("sv_user")) || null,
    token: localStorage.getItem("sv_token") || null,
    masterKey: null,
    entries: [],
    isLocked: true,
    isLoading: false,
    isUnlocking: false, // For login/unlocking sequence animation
    error: null,

    // Inactivity timer
    lastActivity: Date.now(),
    inactivityTimer: null,

    setActivity: () => {
      set({ lastActivity: Date.now() });
    },

    startInactivityTimer: () => {
      if (get().inactivityTimer) clearInterval(get().inactivityTimer);
      
      const timer = setInterval(() => {
        const { lastActivity, token, masterKey, lockVault } = get();
        if (token && masterKey) {
          const elapsed = Date.now() - lastActivity;
          if (elapsed >= 5 * 60 * 1000) { // 5 minutes
            console.log("Inactivity limit reached. Locking vault.");
            lockVault();
          }
        }
      }, 10000); // Check every 10s

      set({ inactivityTimer: timer });
    },

    stopInactivityTimer: () => {
      if (get().inactivityTimer) {
        clearInterval(get().inactivityTimer);
        set({ inactivityTimer: null });
      }
    },

    register: async (username, email, password) => {
      set({ isLoading: true, error: null });
      try {
        // Generate a cryptographically random PBKDF2 salt (16 bytes)
        const saltBytes = crypto.getRandomValues(new Uint8Array(16));
        const salt = Array.from(saltBytes).map(b => b.toString(16).padStart(2, "0")).join("");

        const response = await api.post("/auth/register", { username, email, password, salt });
        const { token, user } = response.data;
        
        // Derive master key in memory
        const masterKey = await deriveMasterKey(password, email);
        
        localStorage.setItem("sv_token", token);
        localStorage.setItem("sv_user", JSON.stringify(user));
        
        set({
          token,
          user,
          masterKey,
          isLocked: false,
          isLoading: false
        });
        get().startInactivityTimer();
        return true;
      } catch (err) {
        set({
          isLoading: false,
          error: err.response?.data?.error?.message || err.response?.data?.message || "Registration failed. Try again."
        });
        return false;
      }
    },

    login: async (email, password) => {
      set({ isLoading: true, error: null, isUnlocking: true });
      try {
        const response = await api.post("/auth/login", { email, password });
        const { token, user } = response.data;

        // Derive master key in memory
        const masterKey = await deriveMasterKey(password, email);

        localStorage.setItem("sv_token", token);
        localStorage.setItem("sv_user", JSON.stringify(user));

        set({
          token,
          user,
          masterKey,
          isLocked: false,
          isLoading: false,
          isUnlocking: false
        });
        
        get().startInactivityTimer();
        // Fetch decrypted entries immediately
        await get().fetchEntries();
        return true;
      } catch (err) {
        set({
          isLoading: false,
          isUnlocking: false,
          error: err.response?.data?.message || "Invalid credentials. Try again."
        });
        return false;
      }
    },

    unlock: async (password) => {
      const { user } = get();
      if (!user) {
        set({ error: "No user session found. Please log in." });
        return false;
      }
      
      set({ isLoading: true, error: null, isUnlocking: true });
      try {
        // Derive key
        const masterKey = await deriveMasterKey(password, user.email);
        set({ masterKey, isLocked: false, isLoading: false, isUnlocking: false });
        
        get().startInactivityTimer();
        // Fetch entries
        await get().fetchEntries();
        return true;
      } catch (err) {
        set({
          isLoading: false,
          isUnlocking: false,
          error: "Incorrect master password. Could not decrypt vault."
        });
        return false;
      }
    },

    lockVault: () => {
      set({
        masterKey: null,
        entries: [],
        isLocked: true,
        error: null
      });
      console.log("Vault locked. Cryptographic keys purged from memory.");
    },

    logout: () => {
      get().stopInactivityTimer();
      localStorage.removeItem("sv_token");
      localStorage.removeItem("sv_user");
      set({
        user: null,
        token: null,
        masterKey: null,
        entries: [],
        isLocked: true,
        error: null
      });
    },

    fetchEntries: async () => {
      const { masterKey } = get();
      if (!masterKey) {
        set({ error: "Vault is locked. Cannot fetch entries." });
        return;
      }

      set({ isLoading: true, error: null });
      try {
        const response = await api.get("/vault/entries");
        const encryptedEntries = response.data; // Array of { id, iv, ciphertext }
        
        const decryptedList = [];
        for (const entry of encryptedEntries) {
          try {
            const decryptedString = await decryptEntry(entry, masterKey);
            const decryptedPayload = JSON.parse(decryptedString);
            decryptedList.push({
              id: entry.id,
              ...decryptedPayload
            });
          } catch (decError) {
            console.error("Failed to decrypt entry ID:", entry.id, decError);
            // Push entry as locked or skip if unreadable
          }
        }

        set({ entries: decryptedList, isLoading: false });
      } catch (err) {
        set({
          isLoading: false,
          error: err.response?.data?.message || "Failed to fetch vault items."
        });
      }
    },

    addEntry: async (plaintextEntry) => {
      const { masterKey } = get();
      if (!masterKey) {
        set({ error: "Vault is locked. Cannot add entry." });
        return false;
      }

      set({ isLoading: true, error: null });
      try {
        const encryptedBlob = await encryptEntry(JSON.stringify(plaintextEntry), masterKey);
        
        const response = await api.post("/vault/entries", encryptedBlob);
        const newEncryptedEntry = response.data; // { id, iv, ciphertext }
        
        // Decrypt to append to local state
        const decryptedString = await decryptEntry(newEncryptedEntry, masterKey);
        const decryptedPayload = JSON.parse(decryptedString);

        set((state) => ({
          entries: [...state.entries, { id: newEncryptedEntry.id, ...decryptedPayload }],
          isLoading: false
        }));
        return true;
      } catch (err) {
        set({
          isLoading: false,
          error: err.response?.data?.message || "Failed to save entry."
        });
        return false;
      }
    },

    updateEntry: async (id, plaintextEntry) => {
      const { masterKey } = get();
      if (!masterKey) {
        set({ error: "Vault is locked. Cannot update entry." });
        return false;
      }

      set({ isLoading: true, error: null });
      try {
        const encryptedBlob = await encryptEntry(JSON.stringify(plaintextEntry), masterKey);
        
        const response = await api.put(`/vault/entries/${id}`, encryptedBlob);
        const updatedEncryptedEntry = response.data; // { id, iv, ciphertext }

        const decryptedString = await decryptEntry(updatedEncryptedEntry, masterKey);
        const decryptedPayload = JSON.parse(decryptedString);

        set((state) => ({
          entries: state.entries.map((item) =>
            item.id === id ? { id, ...decryptedPayload } : item
          ),
          isLoading: false
        }));
        return true;
      } catch (err) {
        set({
          isLoading: false,
          error: err.response?.data?.message || "Failed to update entry."
        });
        return false;
      }
    },

    deleteEntry: async (id) => {
      set({ isLoading: true, error: null });
      try {
        await api.delete(`/vault/entries/${id}`);
        
        set((state) => ({
          entries: state.entries.filter((item) => item.id !== id),
          isLoading: false
        }));
        return true;
      } catch (err) {
        set({
          isLoading: false,
          error: err.response?.data?.message || "Failed to delete entry."
        });
        return false;
      }
    },
    
    clearError: () => set({ error: null })
  };
});
