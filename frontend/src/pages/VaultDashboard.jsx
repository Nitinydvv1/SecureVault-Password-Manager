import React, { useState, useEffect, useRef } from "react";
import { useVaultStore } from "../store/vaultStore";
import { motion, AnimatePresence } from "framer-motion";
import GlassCard from "../components/GlassCard";
import FloatingInput from "../components/FloatingInput";
import PasswordStrengthMeter from "../components/PasswordStrengthMeter";
import ShieldLogo from "../components/ShieldLogo";
import {
  Search, Plus, Shield, Key, CreditCard, FileText, User, 
  ExternalLink, Eye, EyeOff, Copy, Check, Trash2, Edit3, 
  Lock, Unlock, LogOut, Settings, HelpCircle, RefreshCw, X, Download
} from "lucide-react";
import { analyzePassword } from "../utils/crypto";

export default function VaultDashboard() {
  const {
    user, entries, isLocked, isLoading, error, clearError,
    fetchEntries, addEntry, updateEntry, deleteEntry, unlock, lockVault, logout, setActivity
  } = useVaultStore();

  const [activeCategory, setActiveCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [unlockPassword, setUnlockPassword] = useState("");
  const [showUnlockError, setShowUnlockError] = useState(null);

  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  // Form state
  const [formTitle, setFormTitle] = useState("");
  const [formCategory, setFormCategory] = useState("Login");
  const [formUsername, setFormUsername] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formUrl, setFormUrl] = useState("");
  const [formNotes, setFormNotes] = useState("");

  // Embedded Generator state
  const [genLength, setGenLength] = useState(16);
  const [genUpper, setGenUpper] = useState(true);
  const [genLower, setGenLower] = useState(true);
  const [genNumbers, setGenNumbers] = useState(true);
  const [genSymbols, setGenSymbols] = useState(true);

  // Keyboard shortcut & Copy states
  const searchInputRef = useRef(null);
  const [copiedStates, setCopiedStates] = useState({}); // maps entryId-field to true/false
  const [countdownStates, setCountdownStates] = useState({}); // maps entryId-field to remaining seconds

  // Visibilities of password cards
  const [visiblePasswords, setVisiblePasswords] = useState({}); // maps entryId to true/false

  // Set up Keyboard Shortcuts (Cmd+K or Ctrl+K)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Fetch entries when the vault is unlocked
  useEffect(() => {
    if (!isLocked) {
      fetchEntries();
    }
  }, [isLocked, fetchEntries]);

  // Handle activity listeners to trigger Zustand activity updater
  useEffect(() => {
    const handleUserActivity = () => setActivity();
    window.addEventListener("mousedown", handleUserActivity);
    window.addEventListener("keydown", handleUserActivity);
    window.addEventListener("scroll", handleUserActivity);
    window.addEventListener("mousemove", handleUserActivity);

    return () => {
      window.removeEventListener("mousedown", handleUserActivity);
      window.removeEventListener("keydown", handleUserActivity);
      window.removeEventListener("scroll", handleUserActivity);
      window.removeEventListener("mousemove", handleUserActivity);
    };
  }, [setActivity]);

  // Handle local unlock submission
  const handleLocalUnlock = async (e) => {
    e.preventDefault();
    setShowUnlockError(null);
    if (!unlockPassword) return;

    const success = await unlock(unlockPassword);
    setUnlockPassword("");
    if (!success) {
      setShowUnlockError("Invalid master password. Please try again.");
    }
  };

  // Open Modal for adding new item
  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormTitle("");
    setFormCategory("Login");
    setFormUsername("");
    setFormPassword("");
    setFormUrl("");
    setFormNotes("");
    setIsModalOpen(true);
  };

  // Open Modal for editing existing item
  const handleOpenEditModal = (item) => {
    setEditingItem(item);
    setFormTitle(item.title || "");
    setFormCategory(item.category || "Login");
    setFormUsername(item.username || "");
    setFormPassword(item.password || "");
    setFormUrl(item.url || "");
    setFormNotes(item.notes || "");
    setIsModalOpen(true);
  };

  // Handle adding/editing submission
  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!formTitle || !formPassword) return;

    const payload = {
      title: formTitle,
      category: formCategory,
      username: formUsername,
      password: formPassword,
      url: formUrl,
      notes: formNotes,
      updatedAt: new Date().toISOString()
    };

    let success = false;
    if (editingItem) {
      success = await updateEntry(editingItem.id, payload);
    } else {
      success = await addEntry(payload);
    }

    if (success) {
      setIsModalOpen(false);
    }
  };

  const handleDeleteItem = async (id) => {
    if (confirm("Are you sure you want to delete this entry? This action is permanent and non-reversible.")) {
      const success = await deleteEntry(id);
      if (success && isModalOpen && editingItem?.id === id) {
        setIsModalOpen(false);
      }
    }
  };

  // Password Generator logic inside modal
  const generatePassword = () => {
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?";

    let validChars = "";
    if (genUpper) validChars += uppercase;
    if (genLower) validChars += lowercase;
    if (genNumbers) validChars += numbers;
    if (genSymbols) validChars += symbols;

    if (!validChars) return;

    let generated = "";
    const array = new Uint32Array(genLength);
    crypto.getRandomValues(array);
    for (let i = 0; i < genLength; i++) {
      generated += validChars[array[i] % validChars.length];
    }
    setFormPassword(generated);
  };

  // Copy to clipboard with 30s auto-clear countdown
  const handleCopyToClipboard = (entryId, field, text) => {
    if (!text) return;
    const key = `${entryId}-${field}`;
    
    // Copy
    navigator.clipboard.writeText(text);
    
    // Set copy state
    setCopiedStates((prev) => ({ ...prev, [key]: true }));
    setCountdownStates((prev) => ({ ...prev, [key]: 30 }));

    // Set countdown interval
    const interval = setInterval(() => {
      setCountdownStates((prev) => {
        const nextSec = (prev[key] || 0) - 1;
        if (nextSec <= 0) {
          clearInterval(interval);
          // Overwrite clipboard
          navigator.clipboard.writeText("");
          // Reset states
          setCopiedStates((p) => ({ ...p, [key]: false }));
          return { ...prev, [key]: undefined };
        }
        return { ...prev, [key]: nextSec };
      });
    }, 1000);
  };

  // Filter entries based on search and category
  const filteredEntries = entries.filter((entry) => {
    const matchesCategory = activeCategory === "All" || entry.category === activeCategory;
    const matchesSearch =
      entry.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.username?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.url?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      entry.notes?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const getCategoryIcon = (category) => {
    switch (category) {
      case "Login": return <Key className="w-4 h-4" />;
      case "Cards": return <CreditCard className="w-4 h-4" />;
      case "Notes": return <FileText className="w-4 h-4" />;
      case "IDs": return <Shield className="w-4 h-4" />;
      default: return <Key className="w-4 h-4" />;
    }
  };

  // Inline Locked Vault Screen
  if (isLocked) {
    return (
      <div className="min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 cyber-grid relative">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] radial-glow pointer-events-none" />
        
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md glass-panel p-8 rounded-2xl border border-navy-border shadow-glow text-center space-y-6"
        >
          <div className="flex flex-col items-center">
            <div className="relative">
              <ShieldLogo size={70} />
              <div className="absolute -bottom-2 -right-2 bg-red-500 text-white p-1.5 rounded-full shadow-lg border border-navy-dark">
                <Lock className="w-4 h-4" />
              </div>
            </div>
            <h2 className="mt-5 text-2xl font-bold text-white">Vault is Locked</h2>
            <p className="mt-2 text-sm text-navy-muted">
              For your safety, the local decryption key was cleared due to inactivity. Enter your master password to unlock.
            </p>
          </div>

          {showUnlockError && (
            <div className="p-3 rounded-lg bg-red-950/40 border border-red-500/30 text-red-400 text-xs">
              {showUnlockError}
            </div>
          )}

          <form onSubmit={handleLocalUnlock} className="space-y-4">
            <FloatingInput
              label="Master Password"
              id="unlock-password"
              type="password"
              value={unlockPassword}
              onChange={(e) => setUnlockPassword(e.target.value)}
              required
              autoFocus
            />

            <div className="flex gap-3">
              <button
                type="submit"
                className="flex-grow py-3 px-4 bg-electric-blue hover:bg-blue-600 text-white font-bold rounded-lg transition-all shadow-glow hover:shadow-glow-lg flex items-center justify-center gap-2"
              >
                <Unlock className="w-4 h-4" />
                Unlock Vault
              </button>
              <button
                type="button"
                onClick={logout}
                className="px-4 bg-navy-light/40 hover:bg-navy-light/80 text-navy-muted hover:text-white rounded-lg border border-navy-border/50 transition-colors"
                title="Log Out Session"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </form>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-navy-dark cyber-grid text-slate-200">
      
      {/* 1. SIDEBAR */}
      <aside className="w-full md:w-64 border-b md:border-b-0 md:border-r border-navy-border/60 bg-navy-darker/60 flex flex-col justify-between shrink-0 relative z-20">
        <div>
          {/* Logo Brand */}
          <div className="p-6 border-b border-navy-border/40 flex items-center gap-3">
            <ShieldLogo size={36} />
            <span className="text-lg font-black tracking-wider bg-gradient-to-r from-slate-200 to-electric-blue bg-clip-text text-transparent">
              SECUREVAULT
            </span>
          </div>

          {/* User info & lock status */}
          <div className="p-4 mx-4 my-3 rounded-lg bg-navy-light/20 border border-navy-border/30 flex items-center justify-between">
            <div className="flex items-center gap-2 overflow-hidden">
              <div className="w-8 h-8 rounded-full bg-electric-blue/10 flex items-center justify-center text-electric-blue shrink-0">
                <User className="w-4 h-4" />
              </div>
              <div className="text-left overflow-hidden">
                <p className="text-xs text-white font-semibold truncate leading-none">{user?.username}</p>
                <p className="text-[10px] text-navy-muted truncate mt-0.5">{user?.email}</p>
              </div>
            </div>
            <button 
              onClick={lockVault}
              className="text-navy-muted hover:text-red-400 p-1.5 rounded hover:bg-red-500/10 transition-colors" 
              title="Lock Vault Now"
            >
              <Lock className="w-4 h-4" />
            </button>
          </div>

          {/* Categories Selector */}
          <nav className="p-4 space-y-1 text-left">
            <p className="px-3 text-[10px] font-bold text-navy-muted uppercase tracking-widest mb-2">Categories</p>
            {["All", "Login", "Cards", "Notes", "IDs"].map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={`w-full px-3 py-2.5 rounded-lg flex items-center gap-3 text-sm font-semibold transition-all ${
                  activeCategory === cat
                    ? "bg-electric-blue/15 text-electric-blue border-l-2 border-electric-blue"
                    : "text-navy-muted hover:text-slate-200 hover:bg-navy-light/35"
                }`}
              >
                {cat === "All" ? <Shield className="w-4 h-4" /> : getCategoryIcon(cat)}
                <span>{cat === "All" ? "All Secret items" : `${cat}s`}</span>
                <span className="ml-auto text-xs bg-navy-light px-2 py-0.5 rounded-full border border-navy-border/20 text-navy-muted">
                  {cat === "All" ? entries.length : entries.filter(e => e.category === cat).length}
                </span>
              </button>
            ))}
          </nav>
        </div>

        {/* Sidebar Footer Controls */}
        <div className="p-4 border-t border-navy-border/40 space-y-1">
          <button
            onClick={() => navigate("/generator")}
            className="w-full px-3 py-2.5 rounded-lg text-sm text-navy-muted hover:text-white flex items-center gap-3 font-semibold transition-colors text-left"
          >
            <Settings className="w-4 h-4" />
            Password Generator
          </button>
          <button
            onClick={() => navigate("/settings")}
            className="w-full px-3 py-2.5 rounded-lg text-sm text-navy-muted hover:text-white flex items-center gap-3 font-semibold transition-colors text-left"
          >
            <Settings className="w-4 h-4" />
            Security & Settings
          </button>
          <button
            onClick={logout}
            className="w-full px-3 py-2.5 rounded-lg text-sm text-navy-muted hover:text-red-400 flex items-center gap-3 font-semibold hover:bg-red-500/5 transition-colors text-left"
          >
            <LogOut className="w-4 h-4" />
            Log Out Session
          </button>
        </div>
      </aside>

      {/* 2. MAIN DASHBOARD CONTENT AREA */}
      <main className="flex-grow flex flex-col overflow-hidden relative z-10">
        
        {/* Header Bar */}
        <header className="p-6 border-b border-navy-border/40 bg-navy-darker/30 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          {/* Fuzzy Search and Cmd+K Keyboard listener */}
          <div className="relative max-w-md w-full">
            <span className="absolute left-3.5 top-3 text-navy-muted">
              <Search className="w-4 h-4" />
            </span>
            <input
              ref={searchInputRef}
              type="text"
              placeholder="Search secrets... (Press ⌘K or Ctrl+K)"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-16 py-2.5 bg-navy-light/40 border border-navy-border/50 rounded-lg text-sm placeholder-navy-muted focus:border-electric-blue transition-all"
            />
            <kbd className="absolute right-3 top-3 text-[10px] font-mono px-2 py-0.5 bg-navy-light rounded border border-navy-border/30 text-navy-muted">
              ⌘K
            </kbd>
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleOpenAddModal}
              className="px-4 py-2.5 bg-electric-blue hover:bg-blue-600 text-white rounded-lg text-sm font-bold flex items-center gap-2 transition-all shadow-glow"
            >
              <Plus className="w-4 h-4" />
              Add Vault Item
            </button>
          </div>
        </header>

        {/* Dashboard Entries Grid */}
        <div className="p-6 overflow-y-auto flex-grow">
          {filteredEntries.length === 0 ? (
            <div className="h-[400px] flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-navy-light/50 border border-navy-border/40 flex items-center justify-center text-navy-muted">
                <Search className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg font-bold text-white">No items found</h3>
                <p className="text-sm text-navy-muted max-w-sm">
                  {searchQuery 
                    ? `No entries match "${searchQuery}" in category "${activeCategory}"`
                    : `Create your first encryption entry in category "${activeCategory}" by clicking Add Vault Item.`
                  }
                </p>
              </div>
              {!searchQuery && (
                <button
                  onClick={handleOpenAddModal}
                  className="px-5 py-2.5 rounded-lg border border-electric-blue/40 bg-electric-blue/10 hover:bg-electric-blue/20 text-electric-blue hover:text-white font-semibold transition-all"
                >
                  Create Entry
                </button>
              )}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredEntries.map((item, idx) => {
                const isPasswordShown = !!visiblePasswords[item.id];
                const countUsernameKey = `${item.id}-username`;
                const countPasswordKey = `${item.id}-password`;
                
                return (
                  <GlassCard key={item.id} hover={true} delay={idx * 0.05}>
                    
                    {/* Header */}
                    <div className="flex items-start justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-9 h-9 rounded-lg bg-electric-blue/10 flex items-center justify-center text-electric-blue border border-electric-blue/20 shrink-0">
                          {getCategoryIcon(item.category)}
                        </div>
                        <div className="text-left">
                          <h4 className="font-bold text-white text-base leading-tight truncate max-w-[150px]">{item.title}</h4>
                          <span className="text-[10px] text-navy-muted font-bold tracking-widest uppercase">{item.category}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          onClick={() => handleOpenEditModal(item)}
                          className="p-1.5 text-navy-muted hover:text-electric-blue hover:bg-navy-light rounded transition-colors"
                          title="Edit Item"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="p-1.5 text-navy-muted hover:text-red-400 hover:bg-navy-light rounded transition-colors"
                          title="Delete Item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Middle Details */}
                    <div className="my-5 space-y-3.5 text-sm text-left">
                      {/* Username Row */}
                      {item.username && (
                        <div className="space-y-1">
                          <span className="text-[10px] text-navy-muted uppercase font-bold tracking-wider">Username</span>
                          <div className="flex items-center justify-between p-2 rounded bg-navy-darker/60 border border-navy-border/40">
                            <span className="font-mono text-slate-200 truncate pr-2">{item.username}</span>
                            <button
                              onClick={() => handleCopyToClipboard(item.id, "username", item.username)}
                              className="text-navy-muted hover:text-electric-blue p-1 rounded hover:bg-navy-light transition-colors relative"
                            >
                              {copiedStates[countUsernameKey] ? (
                                <Check className="w-4 h-4 text-emerald-400" />
                              ) : (
                                <Copy className="w-4 h-4" />
                              )}
                              
                              {/* 30s Countdown Pill */}
                              {countdownStates[countUsernameKey] !== undefined && (
                                <span className="absolute -top-7 right-0 text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                  {countdownStates[countUsernameKey]}s
                                </span>
                              )}
                            </button>
                          </div>
                        </div>
                      )}

                      {/* Password Row */}
                      {item.password && (
                        <div className="space-y-1">
                          <span className="text-[10px] text-navy-muted uppercase font-bold tracking-wider">Password</span>
                          <div className="flex items-center justify-between p-2 rounded bg-navy-darker/60 border border-navy-border/40">
                            <span className="font-mono text-slate-200 truncate pr-2 select-all">
                              {isPasswordShown ? item.password : "••••••••••••••••"}
                            </span>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                onClick={() => setVisiblePasswords(p => ({ ...p, [item.id]: !p[item.id] }))}
                                className="text-navy-muted hover:text-slate-200 p-1 rounded transition-colors"
                              >
                                {isPasswordShown ? (
                                  <EyeOff className="w-4 h-4 text-electric-blue animate-pulse-glow" />
                                ) : (
                                  <Eye className="w-4 h-4" />
                                )}
                              </button>
                              <button
                                onClick={() => handleCopyToClipboard(item.id, "password", item.password)}
                                className="text-navy-muted hover:text-electric-blue p-1 rounded hover:bg-navy-light transition-colors relative"
                              >
                                {copiedStates[countPasswordKey] ? (
                                  <Check className="w-4 h-4 text-emerald-400" />
                                ) : (
                                  <Copy className="w-4 h-4" />
                                )}

                                {/* 30s Countdown Pill */}
                                {countdownStates[countPasswordKey] !== undefined && (
                                  <span className="absolute -top-7 right-0 text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                    {countdownStates[countPasswordKey]}s
                                  </span>
                                )}
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Footer URL / Notes links */}
                    <div className="flex items-center justify-between border-t border-navy-border/30 pt-3 text-xs text-navy-muted">
                      {item.url ? (
                        <a
                          href={item.url.startsWith("http") ? item.url : `https://${item.url}`}
                          target="_blank"
                          rel="noreferrer"
                          className="flex items-center gap-1 text-electric-blue hover:underline"
                        >
                          <ExternalLink className="w-3 h-3" />
                          <span>Visit Website</span>
                        </a>
                      ) : (
                        <span />
                      )}
                      <span>
                        {item.updatedAt ? new Date(item.updatedAt).toLocaleDateString() : ""}
                      </span>
                    </div>

                    {/* Visual clipboard clear countdown progress bars */}
                    {(countdownStates[countUsernameKey] || countdownStates[countPasswordKey]) && (
                      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-navy-light overflow-hidden">
                        <motion.div
                          className="h-full bg-emerald-500 shadow-glow"
                          initial={{ width: "100%" }}
                          animate={{ width: "0%" }}
                          transition={{ duration: 30, ease: "linear" }}
                        />
                      </div>
                    )}
                  </GlassCard>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* 3. ADD / EDIT ENTRY MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy-darker/80 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="w-full max-w-2xl bg-navy-dark border border-navy-border rounded-2xl shadow-glow-lg overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-navy-border/40 flex items-center justify-between">
                <h3 className="text-xl font-bold text-white">
                  {editingItem ? `Edit Secret: ${editingItem.title}` : "Add Secret Item"}
                </h3>
                <button
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-lg text-navy-muted hover:text-white hover:bg-navy-light transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Modal Body (Scrollable) */}
              <div className="p-6 overflow-y-auto space-y-6 flex-grow text-left">
                <form id="vault-entry-form" onSubmit={handleSaveItem} className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  <div className="space-y-4 md:col-span-2">
                    <FloatingInput
                      label="Title"
                      id="item-title"
                      value={formTitle}
                      onChange={(e) => setFormTitle(e.target.value)}
                      required
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-navy-muted uppercase font-bold tracking-wider pl-1">Category</label>
                    <select
                      value={formCategory}
                      onChange={(e) => setFormCategory(e.target.value)}
                      className="w-full px-4 py-3 bg-navy-light/40 border border-navy-border rounded-lg text-slate-100 placeholder-transparent transition-all outline-none focus:border-electric-blue"
                    >
                      <option value="Login">Login Credential</option>
                      <option value="Cards">Credit Card</option>
                      <option value="Notes">Secure Note</option>
                      <option value="IDs">Government ID</option>
                    </select>
                  </div>

                  <FloatingInput
                    label="Username / Email"
                    id="item-username"
                    value={formUsername}
                    onChange={(e) => setFormUsername(e.target.value)}
                  />

                  <div className="space-y-4 md:col-span-2 relative">
                    <FloatingInput
                      label="Password / Encryption Value"
                      id="item-password"
                      type="password"
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      required
                    />
                    
                    {/* Real-time Password Strength Meter */}
                    <div className="bg-navy-light/10 border border-navy-border/20 rounded-lg p-4 mt-2">
                      <PasswordStrengthMeter password={formPassword} showSuggestions={true} />
                    </div>
                  </div>

                  <FloatingInput
                    label="Website URL"
                    id="item-url"
                    value={formUrl}
                    onChange={(e) => setFormUrl(e.target.value)}
                  />

                  <div className="md:col-span-2 space-y-1">
                    <label className="text-xs text-navy-muted uppercase font-bold tracking-wider pl-1">Notes / Secure Metadata</label>
                    <textarea
                      value={formNotes}
                      onChange={(e) => setFormNotes(e.target.value)}
                      rows={3}
                      placeholder="Add secure notes (e.g. recovery codes, answers to security questions)..."
                      className="w-full px-4 py-3 bg-navy-light/40 border border-navy-border rounded-lg text-slate-100 placeholder-navy-muted/50 transition-all outline-none focus:border-electric-blue"
                    />
                  </div>
                </form>

                {/* Password Generator Sidebar/Drawer directly in modal */}
                <div className="border-t border-navy-border/40 pt-5 mt-5">
                  <h4 className="text-sm font-bold text-white flex items-center gap-2 mb-4">
                    <Key className="w-4 h-4 text-electric-blue" />
                    Embedded Password Generator
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-navy-light/20 border border-navy-border/30 rounded-xl p-5">
                    {/* Length slider */}
                    <div className="space-y-3 text-left">
                      <div className="flex justify-between text-xs text-navy-muted uppercase font-bold tracking-wider">
                        <span>Length</span>
                        <span className="text-electric-blue font-mono">{genLength}</span>
                      </div>
                      <input
                        type="range"
                        min="8"
                        max="128"
                        value={genLength}
                        onChange={(e) => setGenLength(parseInt(e.target.value))}
                      />
                    </div>

                    {/* Generation options */}
                    <div className="grid grid-cols-2 gap-3 text-sm text-left">
                      <label className="flex items-center gap-2.5 text-navy-muted hover:text-white cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={genUpper}
                          onChange={(e) => setGenUpper(e.target.checked)}
                          className="rounded bg-navy-dark border-navy-border text-electric-blue focus:ring-0 focus:ring-offset-0"
                        />
                        Uppercase (A-Z)
                      </label>
                      <label className="flex items-center gap-2.5 text-navy-muted hover:text-white cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={genLower}
                          onChange={(e) => setGenLower(e.target.checked)}
                          className="rounded bg-navy-dark border-navy-border text-electric-blue focus:ring-0 focus:ring-offset-0"
                        />
                        Lowercase (a-z)
                      </label>
                      <label className="flex items-center gap-2.5 text-navy-muted hover:text-white cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={genNumbers}
                          onChange={(e) => setGenNumbers(e.target.checked)}
                          className="rounded bg-navy-dark border-navy-border text-electric-blue focus:ring-0 focus:ring-offset-0"
                        />
                        Numbers (0-9)
                      </label>
                      <label className="flex items-center gap-2.5 text-navy-muted hover:text-white cursor-pointer select-none">
                        <input
                          type="checkbox"
                          checked={genSymbols}
                          onChange={(e) => setGenSymbols(e.target.checked)}
                          className="rounded bg-navy-dark border-navy-border text-electric-blue focus:ring-0 focus:ring-offset-0"
                        />
                        Symbols (!@#)
                      </label>
                    </div>

                    <div className="md:col-span-2">
                      <button
                        type="button"
                        onClick={generatePassword}
                        className="w-full py-2.5 bg-navy-light/40 hover:bg-navy-light/80 border border-navy-border/60 hover:border-electric-blue text-electric-blue hover:text-white rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Generate & Apply Password
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Modal Footer */}
              <div className="p-6 border-t border-navy-border/40 bg-navy-darker/20 flex flex-col sm:flex-row gap-3 justify-between">
                {editingItem ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteItem(editingItem.id)}
                    className="px-4 py-2.5 bg-red-950/40 border border-red-500/30 text-red-400 hover:bg-red-950/80 rounded-lg text-sm font-semibold flex items-center gap-2 transition-colors justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                    Delete Secret
                  </button>
                ) : (
                  <span />
                )}
                
                <div className="flex flex-col sm:flex-row gap-3">
                  <button
                    type="button"
                    onClick={() => setIsModalOpen(false)}
                    className="px-5 py-2.5 border border-navy-border text-navy-muted hover:text-white hover:bg-navy-light rounded-lg text-sm font-semibold transition-colors justify-center"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    form="vault-entry-form"
                    className="px-6 py-2.5 bg-electric-blue hover:bg-blue-600 text-white font-bold rounded-lg text-sm transition-all shadow-glow hover:shadow-glow-lg flex items-center justify-center gap-2"
                  >
                    {editingItem ? "Update Secret" : "Encrypt & Save"}
                  </button>
                </div>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
