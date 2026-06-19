import React from "react";
import { analyzePassword } from "../utils/crypto";
import { ShieldCheck, ShieldAlert, Check, X } from "lucide-react";

export default function PasswordStrengthMeter({ password, showSuggestions = true }) {
  const { score, label, color, textColor, suggestions } = analyzePassword(password);

  return (
    <div className="w-full space-y-2.5">
      {/* Label and Score Text */}
      <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider">
        <span className="text-navy-muted">Password Strength</span>
        <span className={`${textColor} flex items-center gap-1 transition-colors duration-300`}>
          {score >= 3 ? (
            <ShieldCheck className="w-3.5 h-3.5" />
          ) : (
            <ShieldAlert className="w-3.5 h-3.5" />
          )}
          {label}
        </span>
      </div>

      {/* Strength Bars */}
      <div className="grid grid-cols-4 gap-2">
        {[1, 2, 3, 4].map((step) => {
          const isActive = password && step <= score;
          return (
            <div
              key={step}
              className="h-2 rounded-full bg-navy-light overflow-hidden relative"
            >
              <div
                className={`h-full strength-bar absolute left-0 top-0 rounded-full ${color}`}
                style={{
                  width: isActive ? "100%" : "0%",
                }}
              />
            </div>
          );
        })}
      </div>

      {/* Suggestions List */}
      {showSuggestions && password && (
        <ul className="space-y-1.5 pt-1">
          {suggestions.map((suggestion, idx) => {
            const isSuccess = score === 4 || (score === 3 && idx === suggestions.length - 1 && !suggestion.includes("Add"));
            return (
              <li
                key={idx}
                className={`text-xs flex items-start gap-1.5 transition-all duration-300 ${
                  isSuccess ? "text-emerald-400/80" : "text-navy-muted"
                }`}
              >
                {isSuccess ? (
                  <Check className="w-3 h-3 mt-0.5 shrink-0 text-emerald-400" />
                ) : (
                  <span className="w-1.5 h-1.5 rounded-full bg-electric-blue/50 mt-1.5 shrink-0" />
                )}
                <span>{suggestion}</span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
