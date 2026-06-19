import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Key, Copy, Check, RefreshCw, ChevronLeft, ShieldCheck, ShieldAlert, Sparkles } from "lucide-react";
import ShieldLogo from "../components/ShieldLogo";

export default function PasswordGeneratorPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState("");
  const [length, setLength] = useState(20);
  const [useUpper, setUseUpper] = useState(true);
  const [useLower, setUseLower] = useState(true);
  const [useNumbers, setUseNumbers] = useState(true);
  const [useSymbols, setUseSymbols] = useState(true);
  const [isCopied, setIsCopied] = useState(false);

  const generatePassword = () => {
    const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const lowercase = "abcdefghijklmnopqrstuvwxyz";
    const numbers = "0123456789";
    const symbols = "!@#$%^&*()_+-=[]{}|;:,.<>?";

    let pool = "";
    if (useUpper) pool += uppercase;
    if (useLower) pool += lowercase;
    if (useNumbers) pool += numbers;
    if (useSymbols) pool += symbols;

    if (!pool) {
      setPassword("");
      return;
    }

    let generated = "";
    const randomBuffer = new Uint32Array(length);
    crypto.getRandomValues(randomBuffer);
    for (let i = 0; i < length; i++) {
      generated += pool[randomBuffer[i] % pool.length];
    }
    setPassword(generated);
  };

  useEffect(() => {
    generatePassword();
  }, [length, useUpper, useLower, useNumbers, useSymbols]);

  const handleCopy = () => {
    if (!password) return;
    navigator.clipboard.writeText(password);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  // Color-coded character visual highlights
  const renderColoredCharacters = () => {
    if (!password) return <span className="text-navy-muted">Select at least one character type</span>;
    return password.split("").map((char, index) => {
      let colorClass = "text-slate-100"; // Letters default
      if (/[0-9]/.test(char)) {
        colorClass = "text-emerald-400 font-bold";
      } else if (/[!@#$%^&*()_+\-=\[\]{}|;:,.<>?]/.test(char)) {
        colorClass = "text-electric-cyan font-bold";
      } else if (/[A-Z]/.test(char)) {
        colorClass = "text-electric-blue";
      }
      return (
        <span key={index} className={colorClass}>
          {char}
        </span>
      );
    });
  };

  // Mathematical Entropy bits calculator
  // Formula: E = L * log2(PoolSize)
  const calculateEntropy = () => {
    let poolSize = 0;
    if (useUpper) poolSize += 26;
    if (useLower) poolSize += 26;
    if (useNumbers) poolSize += 10;
    if (useSymbols) poolSize += 32; // Standard special character pool size

    if (poolSize === 0 || password.length === 0) return 0;
    return Math.floor(length * Math.log2(poolSize));
  };

  const entropy = calculateEntropy();

  const getEntropyDetails = () => {
    if (entropy < 40) return { label: "Very Weak", color: "bg-red-500", text: "text-red-400", desc: "Easily cracked in minutes or seconds via dictionary attacks." };
    if (entropy < 60) return { label: "Weak / Reasonable", color: "bg-orange-500", text: "text-orange-400", desc: "Might resist simple online automated attempts, but unsafe." };
    if (entropy < 80) return { label: "Strong", color: "bg-yellow-500", text: "text-yellow-400", desc: "Excellent protection against modern supercomputer brute-forcing." };
    return { label: "Excellent / Military Grade", color: "bg-emerald-500", text: "text-emerald-400", desc: "Virtually uncrackable with any modern computer systems." };
  };

  const rating = getEntropyDetails();

  return (
    <div className="relative min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 cyber-grid overflow-hidden">
      {/* Background Radial Glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] radial-glow pointer-events-none" />

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-xl glass-panel p-8 rounded-2xl border border-navy-border shadow-glow"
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
        <div className="text-center mb-6 space-y-1">
          <h2 className="text-2xl font-extrabold text-white flex items-center justify-center gap-2">
            <Sparkles className="w-5 h-5 text-electric-cyan" />
            Password Generator
          </h2>
          <p className="text-xs text-navy-muted uppercase tracking-widest">
            Derive cryptographically secure key values locally
          </p>
        </div>

        {/* Result Area */}
        <div className="relative bg-navy-darker/80 border border-navy-border/60 rounded-xl p-5 mb-6 flex flex-col justify-center min-h-[70px]">
          <div className="font-mono text-lg break-all pr-12 text-left leading-relaxed">
            {renderColoredCharacters()}
          </div>
          
          <div className="absolute right-3 flex items-center gap-1.5">
            <button
              onClick={generatePassword}
              className="p-2 text-navy-muted hover:text-electric-blue hover:bg-navy-light rounded-lg transition-colors"
              title="Regenerate Password"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
            <button
              onClick={handleCopy}
              disabled={!password}
              className="p-2 text-navy-muted hover:text-emerald-400 hover:bg-navy-light rounded-lg transition-colors relative"
              title="Copy to Clipboard"
            >
              {isCopied ? (
                <Check className="w-4 h-4 text-emerald-400" />
              ) : (
                <Copy className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>

        {/* Entropy Rating & Metas */}
        <div className="bg-navy-light/20 border border-navy-border/30 rounded-xl p-5 mb-8 space-y-4 text-left">
          <div className="flex items-center justify-between">
            <span className="text-xs text-navy-muted uppercase font-bold tracking-wider">Entropy Score</span>
            <span className={`text-xs font-bold ${rating.text} flex items-center gap-1`}>
              {entropy >= 60 ? <ShieldCheck className="w-4 h-4" /> : <ShieldAlert className="w-4 h-4" />}
              {rating.label} ({entropy} bits)
            </span>
          </div>

          {/* Entropy progress bar */}
          <div className="h-2 bg-navy-dark rounded-full overflow-hidden">
            <div
              className={`h-full strength-bar ${rating.color}`}
              style={{ width: `${Math.min(100, (entropy / 128) * 100)}%` }}
            />
          </div>

          <p className="text-xs text-navy-muted leading-relaxed">
            {rating.desc} Based on a complexity pool size of {length} characters.
          </p>
        </div>

        {/* Controllers */}
        <div className="space-y-6">
          {/* Slider */}
          <div className="space-y-3 text-left">
            <div className="flex justify-between text-xs text-navy-muted uppercase font-bold tracking-wider">
              <span>Password Length</span>
              <span className="text-electric-blue font-mono text-sm">{length}</span>
            </div>
            <input
              type="range"
              min="8"
              max="128"
              value={length}
              onChange={(e) => setLength(parseInt(e.target.value))}
            />
          </div>

          {/* Checkboxes */}
          <div className="grid grid-cols-2 gap-4 text-sm text-left border-t border-navy-border/30 pt-5">
            <label className="flex items-center gap-3 text-slate-300 hover:text-white cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useUpper}
                onChange={(e) => setUseUpper(e.target.checked)}
                className="w-4 h-4 rounded bg-navy-dark border-navy-border text-electric-blue focus:ring-0"
              />
              Uppercase (A-Z)
            </label>
            <label className="flex items-center gap-3 text-slate-300 hover:text-white cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useLower}
                onChange={(e) => setUseLower(e.target.checked)}
                className="w-4 h-4 rounded bg-navy-dark border-navy-border text-electric-blue focus:ring-0"
              />
              Lowercase (a-z)
            </label>
            <label className="flex items-center gap-3 text-slate-300 hover:text-white cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useNumbers}
                onChange={(e) => setUseNumbers(e.target.checked)}
                className="w-4 h-4 rounded bg-navy-dark border-navy-border text-electric-blue focus:ring-0"
              />
              Numbers (0-9)
            </label>
            <label className="flex items-center gap-3 text-slate-300 hover:text-white cursor-pointer select-none">
              <input
                type="checkbox"
                checked={useSymbols}
                onChange={(e) => setUseSymbols(e.target.checked)}
                className="w-4 h-4 rounded bg-navy-dark border-navy-border text-electric-blue focus:ring-0"
              />
              Symbols (!@#$%)
            </label>
          </div>
        </div>

        {/* Action Button */}
        <div className="mt-8">
          <button
            onClick={handleCopy}
            className="w-full py-4 rounded-lg bg-electric-blue hover:bg-blue-600 text-white font-bold transition-all shadow-glow hover:shadow-glow-lg flex items-center justify-center gap-2"
          >
            <Copy className="w-5 h-5" />
            Copy Generated Password
          </button>
        </div>

      </motion.div>
    </div>
  );
}
