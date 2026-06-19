import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion } from "framer-motion";
import { useVaultStore } from "../store/vaultStore";
import { ChevronLeft, Download, ShieldCheck, User, LogOut, Key, Info, HelpCircle } from "lucide-react";
import ShieldLogo from "../components/ShieldLogo";
import api from "../utils/api";

export default function SettingsPage() {
  const navigate = useNavigate();
  const { user, entries, logout } = useVaultStore();
  const [isExporting, setIsExporting] = useState(false);
  const [exportSuccess, setExportSuccess] = useState(false);

  const handleExportEncryptedDB = async () => {
    setIsExporting(true);
    setExportSuccess(false);
    try {
      // Fetch the raw encrypted blobs from the server
      const response = await api.get("/vault/entries");
      const encryptedData = response.data; // Array of { id, iv, ciphertext }

      // Package into JSON blob
      const exportPayload = {
        exporter: "SecureVault Core",
        version: "1.0",
        exportedAt: new Date().toISOString(),
        userEmail: user?.email,
        recordsCount: encryptedData.length,
        vaultData: encryptedData // raw encrypted entries
      };

      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportPayload, null, 2));
      const downloadAnchor = document.createElement("a");
      downloadAnchor.setAttribute("href", dataStr);
      downloadAnchor.setAttribute("download", `securevault_encrypted_backup_${new Date().toISOString().split('T')[0]}.json`);
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      downloadAnchor.remove();

      setExportSuccess(true);
      setTimeout(() => setExportSuccess(false), 4000);
    } catch (err) {
      console.error("Failed to export encrypted database:", err);
      alert("Failed to export encrypted database. Please check connection.");
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 cyber-grid overflow-hidden">
      {/* Background Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] radial-glow pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl glass-panel p-8 rounded-2xl border border-navy-border shadow-glow text-left"
      >
        {/* Header Back Link */}
        <div className="flex items-center justify-between mb-8 border-b border-navy-border/40 pb-5">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-navy-muted hover:text-white transition-colors text-sm font-semibold"
          >
            <ChevronLeft className="w-4 h-4" />
            Go Back
          </button>
          <div className="flex items-center gap-2">
            <ShieldLogo size={32} />
            <span className="text-sm font-black tracking-widest text-white">SECUREVAULT</span>
          </div>
        </div>

        {/* Title */}
        <div className="mb-8 space-y-1.5">
          <h2 className="text-2xl font-extrabold text-white">Security & Settings</h2>
          <p className="text-xs text-navy-muted uppercase tracking-widest">
            Configure vault security, profile parameters and secure backup tasks
          </p>
        </div>

        {/* Settings blocks */}
        <div className="space-y-6">
          
          {/* Block 1: Profile Info */}
          <div className="p-5 rounded-xl border border-navy-border/60 bg-navy-light/20 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <User className="w-4 h-4 text-electric-blue" />
              User Profile Profile
            </h3>
            <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
              <div>
                <span className="text-navy-muted block mb-1">Username</span>
                <span className="text-slate-200 text-sm">{user?.username || "Guest User"}</span>
              </div>
              <div>
                <span className="text-navy-muted block mb-1">Email Address</span>
                <span className="text-slate-200 text-sm truncate block">{user?.email || "No Email"}</span>
              </div>
            </div>
          </div>

          {/* Block 2: Export Options */}
          <div className="p-5 rounded-xl border border-navy-border/60 bg-navy-light/20 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Download className="w-4 h-4 text-electric-cyan" />
              Zero-Knowledge Export Backup
            </h3>
            <p className="text-xs text-navy-muted leading-relaxed">
              Export your entire password vault database. The export contains raw encrypted JSON database blobs. Plaintext values are never exported. This backup can only be decrypted offline using your master password.
            </p>

            {exportSuccess && (
              <div className="p-3 rounded bg-emerald-950/40 border border-emerald-500/30 text-emerald-400 text-xs flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Encrypted JSON file exported and downloaded successfully!</span>
              </div>
            )}

            <button
              onClick={handleExportEncryptedDB}
              disabled={isExporting}
              className="w-full py-3 bg-navy-light/40 hover:bg-navy-light/80 border border-navy-border/60 hover:border-electric-blue text-electric-blue hover:text-white rounded-lg text-sm font-bold transition-all flex items-center justify-center gap-2"
            >
              {isExporting ? "Fetching database..." : "Export Encrypted JSON"}
            </button>
          </div>

          {/* Block 3: Security parameters & explanations */}
          <div className="p-5 rounded-xl border border-navy-border/60 bg-navy-light/20 space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Key className="w-4 h-4 text-yellow-500" />
              Memory Safeguards details
            </h3>
            <div className="space-y-3 text-xs leading-relaxed text-navy-muted">
              <div className="flex items-start gap-2.5">
                <Info className="w-4 h-4 text-electric-blue shrink-0 mt-0.5" />
                <p>
                  <strong className="text-slate-300">In-Memory Master Key:</strong> SecureVault stores the Derived CryptoKey object inside a local JavaScript variable context. It is never copied to localStorage, sessionStorage, or indexedDB.
                </p>
              </div>
              <div className="flex items-start gap-2.5">
                <Info className="w-4 h-4 text-electric-blue shrink-0 mt-0.5" />
                <p>
                  <strong className="text-slate-300">Inactivity Trigger:</strong> If no keyboard, click, or mouse hover inputs are detected for <strong className="text-white">5 minutes</strong>, the store will purge the master key and clear your decrypted entries immediately.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Logout */}
        <div className="mt-8 flex justify-end">
          <button
            onClick={logout}
            className="px-6 py-3 bg-red-950/40 hover:bg-red-950/80 border border-red-500/30 text-red-400 rounded-lg text-sm font-bold transition-colors flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Terminate Current Session
          </button>
        </div>

      </motion.div>
    </div>
  );
}
