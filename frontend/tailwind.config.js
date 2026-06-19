/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        navy: {
          darker: "#05070D",
          dark: "#0A0E1A",
          card: "rgba(18, 24, 41, 0.6)",
          border: "rgba(79, 142, 247, 0.15)",
          light: "#121829",
          muted: "#8A94A6",
        },
        electric: {
          blue: "#4F8EF7",
          cyan: "#00F2FE",
          glow: "rgba(79, 142, 247, 0.3)",
        }
      },
      boxShadow: {
        glow: "0 0 15px rgba(79, 142, 247, 0.35)",
        "glow-lg": "0 0 25px rgba(79, 142, 247, 0.5)",
        "glow-cyan": "0 0 15px rgba(0, 252, 254, 0.35)",
        glass: "0 8px 32px 0 rgba(0, 0, 0, 0.37)",
      },
      backdropBlur: {
        xs: "2px",
      },
      animation: {
        "pulse-glow": "pulseGlow 2s infinite ease-in-out",
        "shield-scan": "shieldScan 3s infinite linear",
        "float": "float 6s infinite ease-in-out",
      },
      keyframes: {
        pulseGlow: {
          "0%, 100%": { opacity: 0.6, filter: "drop-shadow(0 0 5px rgba(79, 142, 247, 0.3))" },
          "50%": { opacity: 1, filter: "drop-shadow(0 0 20px rgba(79, 142, 247, 0.8))" }
        },
        shieldScan: {
          "0%": { transform: "translateY(-100%)", opacity: 0 },
          "10%, 90%": { opacity: 0.8 },
          "50%": { transform: "translateY(100%)", opacity: 0.8 },
          "100%": { transform: "translateY(-100%)", opacity: 0 }
        },
        float: {
          "0%, 100%": { transform: "translateY(0px)" },
          "50%": { transform: "translateY(-10px)" }
        }
      }
    },
  },
  plugins: [],
}
