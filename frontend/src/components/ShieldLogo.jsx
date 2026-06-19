import React from "react";
import { motion } from "framer-motion";

export default function ShieldLogo({ size = 80 }) {
  return (
    <div className="relative flex items-center justify-center" style={{ width: size, height: size }}>
      {/* Outer Pulse Rings */}
      <motion.div
        className="absolute rounded-full border border-electric-blue/30 bg-electric-blue/5"
        style={{ width: size * 1.5, height: size * 1.5 }}
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{
          duration: 3,
          repeat: Infinity,
          ease: "easeInOut",
        }}
      />
      <motion.div
        className="absolute rounded-full border border-electric-cyan/20 bg-electric-cyan/2"
        style={{ width: size * 2, height: size * 2 }}
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.1, 0.4, 0.1],
        }}
        transition={{
          duration: 4,
          repeat: Infinity,
          ease: "easeInOut",
          delay: 0.5,
        }}
      />

      {/* Main Shield Svg */}
      <motion.svg
        viewBox="0 0 100 100"
        className="z-10 w-full h-full drop-shadow-glow"
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.8, type: "spring" }}
        whileHover={{ scale: 1.05 }}
      >
        {/* Shield Outer Path */}
        <motion.path
          d="M50 10 L85 20 C85 60, 50 90, 50 90 C50 90, 15 60, 15 20 Z"
          fill="rgba(10, 14, 26, 0.8)"
          stroke="#4F8EF7"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Shield Inner Path */}
        <path
          d="M50 18 L77 26 C77 56, 50 80, 50 80 C50 80, 23 56, 23 26 Z"
          fill="url(#shield-grad)"
          stroke="rgba(0, 242, 254, 0.4)"
          strokeWidth="1.5"
        />

        {/* Glow Gradients */}
        <defs>
          <linearGradient id="shield-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="rgba(79, 142, 247, 0.25)" />
            <stop offset="100%" stopColor="rgba(0, 242, 254, 0.05)" />
          </linearGradient>
        </defs>

        {/* Futuristic Grid Pattern Inside Shield */}
        <g opacity="0.3">
          <line x1="30" y1="35" x2="70" y2="35" stroke="#4F8EF7" strokeWidth="0.5" />
          <line x1="25" y1="50" x2="75" y2="50" stroke="#4F8EF7" strokeWidth="0.5" />
          <line x1="30" y1="65" x2="70" y2="65" stroke="#4F8EF7" strokeWidth="0.5" />
          <line x1="50" y1="20" x2="50" y2="80" stroke="#4F8EF7" strokeWidth="0.5" />
        </g>

        {/* Lock Icon Inside Shield */}
        <motion.g
          animate={{
            y: [0, -3, 0],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        >
          {/* Lock Shackle */}
          <path
            d="M38 45 V38 A12 12 0 0 1 62 38 V45"
            fill="none"
            stroke="#00F2FE"
            strokeWidth="3"
            strokeLinecap="round"
          />
          {/* Lock Body */}
          <rect
            x="32"
            y="44"
            width="36"
            height="26"
            rx="5"
            fill="#4F8EF7"
            stroke="#00F2FE"
            strokeWidth="1"
          />
          {/* Keyhole */}
          <circle cx="50" cy="54" r="3" fill="#0A0E1A" />
          <path d="M50 57 V63" stroke="#0A0E1A" strokeWidth="2.5" strokeLinecap="round" />
        </motion.g>
      </motion.svg>

      {/* Cybernetic Scan Line */}
      <div 
        className="absolute z-20 pointer-events-none w-full overflow-hidden" 
        style={{ 
          height: size, 
          width: size,
          clipPath: "polygon(15% 20%, 85% 20%, 85% 90%, 15% 90%)"
        }}
      >
        <motion.div
          className="w-full h-0.5 bg-gradient-to-r from-transparent via-electric-cyan to-transparent shadow-[0_0_8px_#00F2FE]"
          animate={{
            y: [-size * 0.4, size * 0.9, -size * 0.4],
          }}
          transition={{
            duration: 3,
            repeat: Infinity,
            ease: "linear",
          }}
        />
      </div>
    </div>
  );
}
