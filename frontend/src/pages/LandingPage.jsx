import React from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import { Shield, Key, Eye, Clipboard, Clock, ChevronRight } from "lucide-react";
import ShieldLogo from "../components/ShieldLogo";

const features = [
  {
    icon: Shield,
    title: "Zero-Knowledge Architecture",
    description: "Your master key stays in memory. We encrypt and decrypt everything locally in your browser. Plaintext never touches our servers."
  },
  {
    icon: Key,
    title: "Advanced Cryptography",
    description: "Native PBKDF2 key derivation and 256-bit AES-GCM encryption ensure military-grade security for all entries."
  },
  {
    icon: Clipboard,
    title: "Secure Clipboard Sync",
    description: "One-click copy for credentials. Clipboard contents automatically clear after 30 seconds to protect against snooping."
  },
  {
    icon: Clock,
    title: "Auto-Lock Defense",
    description: "Inactivity monitoring locks down your dashboard after 5 minutes of idling, keeping your secrets secure if you step away."
  }
];

export default function LandingPage() {
  return (
    <div className="relative min-h-screen flex flex-col justify-between overflow-hidden cyber-grid">
      {/* Background Radial Glow */}
      <div className="absolute top-0 inset-x-0 h-[600px] radial-glow pointer-events-none" />

      {/* Navigation Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <ShieldLogo size={42} />
          <span className="text-xl font-extrabold tracking-wider bg-gradient-to-r from-slate-100 via-electric-blue to-electric-cyan bg-clip-text text-transparent">
            SECUREVAULT
          </span>
        </div>
        <Link
          to="/auth"
          className="px-5 py-2.5 rounded-lg border border-electric-blue/40 bg-electric-blue/10 hover:bg-electric-blue/20 text-electric-blue hover:text-white transition-all font-semibold flex items-center gap-1.5 shadow-[0_0_15px_rgba(79,142,247,0.15)] hover:shadow-glow"
        >
          Access Vault
          <ChevronRight className="w-4 h-4" />
        </Link>
      </header>

      {/* Hero Section */}
      <main className="relative z-10 w-full max-w-7xl mx-auto px-6 py-12 md:py-24 flex flex-col md:flex-row items-center gap-12 flex-grow justify-center">
        {/* Hero Left Content */}
        <div className="flex-1 space-y-6 text-left max-w-xl">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-electric-blue/20 bg-electric-blue/5 text-xs font-semibold text-electric-blue uppercase tracking-widest shadow-inner"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-electric-cyan animate-pulse-glow" />
            Next-Gen Security Standard
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-white leading-tight"
          >
            The Secure Way <br />To Manage <br />
            <span className="bg-gradient-to-r from-electric-blue via-[#82b1ff] to-electric-cyan bg-clip-text text-transparent shadow-glow">
              Your Digital Secrets
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-slate-400 text-lg leading-relaxed"
          >
            SecureVault utilizes zero-knowledge browser encryption to keep passwords, payment details, cards, and secure notes safe. We never see your master key.
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="flex flex-col sm:flex-row gap-4 pt-4"
          >
            <Link
              to="/auth?tab=register"
              className="px-8 py-4 rounded-lg bg-electric-blue hover:bg-blue-600 text-white font-bold text-center transition-all shadow-glow-lg hover:shadow-glow flex items-center justify-center gap-2"
            >
              Create Free Account
              <ChevronRight className="w-5 h-5" />
            </Link>
            <Link
              to="/generator"
              className="px-8 py-4 rounded-lg border border-navy-border bg-navy-light/40 hover:bg-navy-light/80 text-slate-300 font-bold text-center transition-all hover:text-white"
            >
              Password Generator
            </Link>
          </motion.div>
        </div>

        {/* Hero Right Graphic */}
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, type: "spring" }}
          className="flex-1 flex justify-center items-center relative"
        >
          {/* Back glows */}
          <div className="absolute w-72 h-72 rounded-full bg-electric-blue/10 blur-3xl pointer-events-none animate-pulse-glow" />
          
          <div className="relative p-12 glass-panel rounded-3xl border border-electric-blue/20 bg-navy-card animate-float shadow-glow flex flex-col items-center">
            {/* Animated Lock Badge */}
            <ShieldLogo size={150} />
            <div className="mt-8 text-center">
              <p className="text-white font-bold text-lg">Zero-Knowledge Core</p>
              <p className="text-xs text-navy-muted mt-1 uppercase tracking-widest">Client AES-GCM 256bit</p>
            </div>
          </div>
        </motion.div>
      </main>

      {/* Features Grid */}
      <section className="relative z-10 w-full max-w-7xl mx-auto px-6 py-20 border-t border-navy-border/50 bg-navy-darker/30">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <h2 className="text-3xl font-bold text-white">Military Grade Protection Features</h2>
          <p className="text-navy-muted">Every aspect of SecureVault is designed to maximize client privacy and defense against data harvesting.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {features.map((feature, index) => {
            const Icon = feature.icon;
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                className="glass-panel p-6 rounded-xl border border-navy-border hover:border-electric-blue/40 transition-colors bg-navy-light/20 flex flex-col justify-between"
              >
                <div>
                  <div className="w-10 h-10 rounded-lg bg-electric-blue/10 flex items-center justify-center text-electric-blue mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-white font-bold text-lg mb-2">{feature.title}</h3>
                  <p className="text-navy-muted text-sm leading-relaxed">{feature.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* Footer */}
      <footer className="relative z-10 w-full py-8 text-center text-xs text-navy-muted border-t border-navy-border/30">
        &copy; {new Date().getFullYear()} SecureVault Inc. All rights reserved. Zero-Knowledge browser architecture.
      </footer>
    </div>
  );
}
