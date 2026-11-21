import type { Config } from "tailwindcss";

/** Extend the utility palette here; primary design tokens live in config/theme.ts. */
const config: Config = {
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./sections/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        ink: "#0E0B09",
        paper: "#F3E9DC",
        amber: "#E8A33D",
        ember: "#C8662B",
      },
      fontFamily: {
        english: ["var(--font-merriweather)"],
      },
    },
  },
  plugins: [],
};

export default config;
