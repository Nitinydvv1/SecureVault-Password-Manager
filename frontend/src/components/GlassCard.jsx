import React from "react";
import { motion } from "framer-motion";

export default function GlassCard({ children, className = "", onClick, hover = true, delay = 0 }) {
  const CardComponent = onClick ? motion.button : motion.div;
  
  return (
    <CardComponent
      onClick={onClick}
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      whileHover={hover ? { 
        y: -4, 
        borderColor: "rgba(79, 142, 247, 0.4)",
        boxShadow: "0 0 25px rgba(79, 142, 247, 0.18)" 
      } : {}}
      className={`glass-panel rounded-xl p-6 text-left border border-navy-border flex flex-col justify-between overflow-hidden relative ${
        hover ? "glass-panel-hover" : ""
      } ${className}`}
    >
      {/* Background Accent Glow */}
      <div className="absolute top-0 right-0 w-24 h-24 bg-gradient-to-br from-electric-blue/10 to-transparent blur-2xl pointer-events-none rounded-full" />
      
      {children}
    </CardComponent>
  );
}
