import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        /* Fond & surfaces */
        paper: "#F8FAFC",
        card: "#FFFFFF",
        elevated: "#EEF2F7",

        /* Texte */
        ink: "#0F172A",
        "ink-soft": "#475569",

        /* Interactif & validation */
        accent: "#00A8FF",
        "accent-deep": "#0088DD",
        success: "#10B981",

        /* Utilitaires */
        muted: "#64748B",
        line: "#E2E8F0",
        "line-dark": "#CBD5E1",
        danger: "#EF4444",
      },
      fontFamily: {
        display: ["var(--font-display)", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
        arabic: ["var(--font-arabic)", "var(--font-sans)", "sans-serif"],
        mono: ["var(--font-mono)", "monospace"],
      },
      boxShadow: {
        lift: "0 4px 24px rgba(15, 23, 42, 0.08)",
        "lift-lg": "0 8px 40px rgba(15, 23, 42, 0.12)",
        "glow-blue": "0 0 24px rgba(0, 168, 255, 0.28)",
        "glow-green": "0 0 20px rgba(16, 185, 129, 0.3)",
      },
      animation: {
        shimmer: "shimmer 1.5s infinite",
        "led-pulse": "led-pulse 2s ease-in-out infinite",
        bounce: "bounce-cart 0.4s ease",
      },
      keyframes: {
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        "led-pulse": {
          "0%, 100%": { boxShadow: "0 0 10px rgba(0, 168, 255, 0.25)" },
          "50%": { boxShadow: "0 0 28px rgba(0, 168, 255, 0.45)" },
        },
        "bounce-cart": {
          "0%, 100%": { transform: "scale(1)" },
          "50%": { transform: "scale(1.3)" },
        },
      },
    },
  },
  plugins: [],
};
export default config;
