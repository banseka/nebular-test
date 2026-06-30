import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "#F5F5F4",
        surface: "#FFFFFF",
        ink: "#111827",
        graphite: "#6B7280",
        accent: "#0D9488",
        success: "#16A34A",
        danger: "#DC2626",
      },
      fontFamily: {
        display: ["var(--font-sans)", "Geist", "General Sans", "sans-serif"],
        sans: ["var(--font-sans)", "Geist", "General Sans", "sans-serif"],
        mono: ["var(--font-mono)", "IBM Plex Mono", "Consolas", "monospace"],
      },
      boxShadow: {
        focus: "0 0 0 3px rgba(13, 148, 136, 0.35)",
      },
    }
  },
  plugins: []
};

export default config;
