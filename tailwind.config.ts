import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#14213D",
        paper: "#FAF8F4",
        signal: "#E8A33D",
        slate: "#5B6472",
        moss: "#4F7A5B",
        rust: "#B3492F",
      },
      fontFamily: {
        display: ["var(--font-display)", "Fraunces", "Georgia", "serif"],
        sans: ["var(--font-body)", "Inter", "IBM Plex Sans", "Arial", "sans-serif"],
        mono: ["var(--font-mono)", "IBM Plex Mono", "Consolas", "monospace"],
      },
      boxShadow: {
        focus: "0 0 0 3px rgba(232, 163, 61, 0.35)",
      },
    }
  },
  plugins: []
};

export default config;
