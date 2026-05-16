/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        mono: ["'JetBrains Mono'", "'Fira Code'", "monospace"],
        sans: ["'DM Sans'", "sans-serif"],
      },
      colors: {
        neon: {
          green: "#00ff87",
          blue: "#00d4ff",
          purple: "#bf5af2",
          orange: "#ff9f0a",
          pink: "#ff375f",
        },
        glass: {
          dark: "rgba(10, 10, 15, 0.85)",
          mid: "rgba(20, 20, 30, 0.7)",
          light: "rgba(40, 40, 60, 0.5)",
          border: "rgba(255, 255, 255, 0.08)",
        },
      },
      backdropBlur: {
        xs: "2px",
      },
      boxShadow: {
        glass: "0 8px 32px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255,255,255,0.06)",
        neon: "0 0 20px rgba(0, 255, 135, 0.3), 0 0 60px rgba(0, 255, 135, 0.1)",
        "neon-blue": "0 0 20px rgba(0, 212, 255, 0.3)",
      },
      animation: {
        "pulse-slow": "pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite",
        shimmer: "shimmer 2s linear infinite",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
      },
    },
  },
  plugins: [],
};
