import React, { useState } from "react";
import { Eye, EyeOff } from "lucide-react";

export default function FloatingInput({
  label,
  id,
  type = "text",
  value,
  onChange,
  required = false,
  error = null,
  disabled = false,
  ...props
}) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = type === "password";

  const handleTogglePassword = () => {
    setShowPassword(!showPassword);
  };

  const currentType = isPassword ? (showPassword ? "text" : "password") : type;

  return (
    <div className="relative w-full">
      <input
        type={currentType}
        id={id}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        placeholder=" "
        className={`peer w-full px-4 py-3 bg-navy-light/40 border rounded-lg text-slate-100 placeholder-transparent transition-all duration-200 outline-none
          ${error 
            ? "border-red-500/50 focus:border-red-500 focus:shadow-[0_0_10px_rgba(239,68,68,0.2)]" 
            : "border-navy-border focus:border-electric-blue focus:shadow-glow"
          }
          ${disabled ? "opacity-50 cursor-not-allowed" : ""}
          ${isPassword ? "pr-12" : ""}
        `}
        {...props}
      />
      <label
        htmlFor={id}
        className="absolute left-4 top-3 text-sm text-navy-muted pointer-events-none transition-all duration-200 origin-[0_0] 
          -translate-y-4 scale-75 
          peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 
          peer-focus:-translate-y-4 peer-focus:scale-75 peer-focus:text-electric-blue"
      >
        {label}
      </label>

      {/* Password Toggle Button */}
      {isPassword && (
        <button
          type="button"
          tabIndex={-1}
          onClick={handleTogglePassword}
          className="absolute right-3 top-3 text-navy-muted hover:text-slate-200 transition-colors"
        >
          {showPassword ? (
            <EyeOff className="w-5 h-5 animate-pulse-glow" />
          ) : (
            <Eye className="w-5 h-5" />
          )}
        </button>
      )}

      {error && (
        <p className="mt-1 text-xs text-red-400 font-medium pl-1">{error}</p>
      )}
    </div>
  );
}
