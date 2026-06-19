import React, { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { useVaultStore } from "../store/vaultStore";
import ShieldLogo from "../components/ShieldLogo";
import FloatingInput from "../components/FloatingInput";
import { ShieldAlert, Unlock, Settings, RefreshCw, Key, ShieldCheck } from "lucide-react";

export default function AuthPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { register, login, isUnlocking, error, clearError } = useVaultStore();

  const [activeTab, setActiveTab] = useState(searchParams.get("tab") === "register" ? "register" : "login");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [validationError, setValidationError] = useState(null);

  // Local state for driving the unlock visual sequence
  const [unlockStep, setUnlockStep] = useState(0);
  const [showSequence, setShowSequence] = useState(false);

  useEffect(() => {
    clearError();
    setValidationError(null);
  }, [activeTab, clearError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setValidationError(null);
    clearError();

    // Validations
    if (!email || !password) {
      setValidationError("All fields are required.");
      return;
    }

    if (activeTab === "register") {
      if (!username) {
        setValidationError("Username is required.");
        return;
      }
      if (password !== confirmPassword) {
        setValidationError("Passwords do not match.");
        return;
      }
      if (password.length < 8) {
        setValidationError("Password must be at least 8 characters.");
        return;
      }

      // Run register
      const success = await register(username, email, password);
      if (success) {
        triggerUnlockSequence();
      }
    } else {
      // Run login
      const success = await login(email, password);
      if (success) {
        triggerUnlockSequence();
      }
    }
  };

  const triggerUnlockSequence = () => {
    setShowSequence(true);
    setUnlockStep(1);

    // Step-by-step unlock animations
    setTimeout(() => setUnlockStep(2), 800);  // PBKDF2 iterations
    setTimeout(() => setUnlockStep(3), 1600); // Master key derived
    setTimeout(() => setUnlockStep(4), 2400); // Fetch entries
    setTimeout(() => setUnlockStep(5), 3200); // Decrypt database
    setTimeout(() => setUnlockStep(6), 3900); // Done
    setTimeout(() => {
      navigate("/vault");
    }, 4500);
  };

  return (
    <div className="relative min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 cyber-grid overflow-hidden">
      {/* Background Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] radial-glow pointer-events-none" />

      {/* Main card */}
      <AnimatePresence mode="wait">
        {!showSequence ? (
          <motion.div
            key="auth-card"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-md glass-panel p-8 rounded-2xl border border-navy-border shadow-glow"
          >
            {/* Header */}
            <div className="flex flex-col items-center mb-8">
              <ShieldLogo size={70} />
              <h2 className="mt-4 text-3xl font-extrabold text-white tracking-wide">
                SECUREVAULT
              </h2>
              <p className="mt-1.5 text-xs text-navy-muted tracking-widest uppercase">
                Zero-Knowledge Password Manager
              </p>
            </div>

            {/* Sliding Tab Handles */}
            <div className="relative flex p-1 mb-8 rounded-lg bg-navy-light/60 border border-navy-border/50">
              {/* Tab indicator backdrop */}
              <motion.div
                className="absolute top-1 bottom-1 rounded-md bg-electric-blue shadow-[0_0_10px_rgba(79,142,247,0.4)]"
                layoutId="activeTabIndicator"
                initial={false}
                animate={{
                  left: activeTab === "login" ? "4px" : "50%",
                  right: activeTab === "login" ? "50%" : "4px",
                }}
                transition={{ type: "spring", stiffness: 350, damping: 30 }}
              />
              <button
                type="button"
                onClick={() => setActiveTab("login")}
                className={`relative z-10 w-1/2 py-2 text-sm font-semibold text-center rounded-md transition-colors ${
                  activeTab === "login" ? "text-white" : "text-navy-muted hover:text-white"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setActiveTab("register")}
                className={`relative z-10 w-1/2 py-2 text-sm font-semibold text-center rounded-md transition-colors ${
                  activeTab === "register" ? "text-white" : "text-navy-muted hover:text-white"
                }`}
              >
                Create Account
              </button>
            </div>

            {/* Error notifications */}
            {(validationError || error) && (
              <div className="mb-6 p-4 rounded-lg bg-red-950/40 border border-red-500/30 text-red-400 text-sm flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 shrink-0 mt-0.5 text-red-500" />
                <span>{validationError || error}</span>
              </div>
            )}

            {/* Auth Form */}
            <form onSubmit={handleSubmit} className="space-y-5">
              {activeTab === "register" && (
                <FloatingInput
                  label="Username"
                  id="username"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  required
                />
              )}

              <FloatingInput
                label="Email Address"
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />

              <FloatingInput
                label="Master Password"
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />

              {activeTab === "register" && (
                <FloatingInput
                  label="Confirm Master Password"
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              )}

              {activeTab === "register" && (
                <div className="text-xs text-navy-muted text-left leading-normal border-t border-navy-border/30 pt-3">
                  <span className="font-semibold text-electric-blue">Important:</span> Your master password is the ONLY key to your data. We do not store it and cannot reset it. Make sure you keep it in a safe place.
                </div>
              )}

              <button
                type="submit"
                disabled={isUnlocking}
                className="w-full mt-2 py-3.5 rounded-lg bg-electric-blue hover:bg-blue-600 text-white font-bold transition-all shadow-glow hover:shadow-glow-lg flex items-center justify-center gap-2 group disabled:opacity-50"
              >
                {isUnlocking ? (
                  <RefreshCw className="w-5 h-5 animate-spin" />
                ) : (
                  <>
                    <Unlock className="w-4 h-4 transition-transform group-hover:-rotate-12" />
                    {activeTab === "login" ? "Decrypt Vault" : "Create Shield"}
                  </>
                )}
              </button>
            </form>
          </motion.div>
        ) : (
          /* High-Tech Animated Vault Unlock Sequence */
          <motion.div
            key="unlock-sequence"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl glass-panel p-8 rounded-2xl border border-electric-blue/30 shadow-glow-lg text-left"
          >
            <div className="flex flex-col items-center mb-6">
              <ShieldLogo size={90} />
              <h2 className="mt-4 text-2xl font-black tracking-widest bg-gradient-to-r from-electric-blue to-electric-cyan bg-clip-text text-transparent">
                VAULT DECRYPTION CORE
              </h2>
              <div className="h-[2px] w-36 bg-gradient-to-r from-transparent via-electric-cyan to-transparent mt-2" />
            </div>

            {/* Sequence steps */}
            <div className="space-y-4 font-mono text-sm border-t border-navy-border/40 pt-6">
              {/* Step 1 */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400">&gt; Connecting to Auth Node...</span>
                {unlockStep >= 1 ? (
                  <span className="text-emerald-400 flex items-center gap-1.5">
                    [ CONNECTED ] <ShieldCheck className="w-4 h-4 shrink-0" />
                  </span>
                ) : (
                  <RefreshCw className="w-4 h-4 animate-spin text-electric-blue" />
                )}
              </div>

              {/* Step 2 */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400">&gt; Deriving key (600,000 PBKDF2 iterations)...</span>
                {unlockStep > 2 ? (
                  <span className="text-emerald-400">[ HASH OK ]</span>
                ) : unlockStep === 2 ? (
                  <span className="text-electric-cyan animate-pulse">DERIVING...</span>
                ) : (
                  <span className="text-navy-muted">[ PENDING ]</span>
                )}
              </div>

              {/* Step 3 */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400">&gt; Generating 256-bit AES-GCM Key...</span>
                {unlockStep > 3 ? (
                  <span className="text-emerald-400 flex items-center gap-1.5">
                    [ KEY READY ] <Key className="w-4 h-4 text-emerald-400" />
                  </span>
                ) : unlockStep === 3 ? (
                  <RefreshCw className="w-4 h-4 animate-spin text-electric-blue" />
                ) : (
                  <span className="text-navy-muted">[ PENDING ]</span>
                )}
              </div>

              {/* Step 4 */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400">&gt; Synchronizing encrypted items...</span>
                {unlockStep > 4 ? (
                  <span className="text-emerald-400">[ SYNC OK ]</span>
                ) : unlockStep === 4 ? (
                  <span className="text-electric-cyan animate-pulse">FETCHING...</span>
                ) : (
                  <span className="text-navy-muted">[ PENDING ]</span>
                )}
              </div>

              {/* Step 5 */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400">&gt; Local memory database decryption...</span>
                {unlockStep > 5 ? (
                  <span className="text-emerald-400">[ PLAIN OK ]</span>
                ) : unlockStep === 5 ? (
                  <span className="text-electric-cyan animate-pulse">DECRYPTING...</span>
                ) : (
                  <span className="text-navy-muted">[ PENDING ]</span>
                )}
              </div>

              {/* Step 6 */}
              <div className="flex items-center justify-between">
                <span className="text-slate-400">&gt; Wiping master password plaintext memory...</span>
                {unlockStep >= 6 ? (
                  <span className="text-emerald-400">[ PURGED ]</span>
                ) : (
                  <span className="text-navy-muted">[ PENDING ]</span>
                )}
              </div>
            </div>

            {/* Process bar */}
            <div className="mt-8 h-2 rounded-full bg-navy-light overflow-hidden relative">
              <motion.div
                className="h-full bg-gradient-to-r from-electric-blue to-electric-cyan shadow-glow"
                initial={{ width: "0%" }}
                animate={{
                  width:
                    unlockStep === 1
                      ? "15%"
                      : unlockStep === 2
                      ? "35%"
                      : unlockStep === 3
                      ? "55%"
                      : unlockStep === 4
                      ? "75%"
                      : unlockStep === 5
                      ? "90%"
                      : unlockStep === 6
                      ? "100%"
                      : "0%",
                }}
                transition={{ duration: 0.8 }}
              />
            </div>
            <div className="mt-2.5 text-right font-mono text-xs text-navy-muted">
              {Math.min(
                100,
                unlockStep === 1
                  ? 15
                  : unlockStep === 2
                  ? 35
                  : unlockStep === 3
                  ? 55
                  : unlockStep === 4
                  ? 75
                  : unlockStep === 5
                  ? 90
                  : unlockStep === 6
                  ? 100
                  : 0
              )}
              % Complete
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
