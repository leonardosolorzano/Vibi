import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        ink: "rgb(var(--ink) / <alpha-value>)",
        moss: "rgb(var(--moss) / <alpha-value>)",
        "moss-hover": "rgb(var(--moss-hover) / <alpha-value>)",
        canvas: "rgb(var(--canvas) / <alpha-value>)",
        surface: "rgb(var(--surface) / <alpha-value>)",
        line: "rgb(var(--line) / <alpha-value>)",
        "line-strong": "rgb(var(--line-strong) / <alpha-value>)",
        muted: "rgb(var(--muted) / <alpha-value>)",
        "muted-soft": "rgb(var(--muted-soft) / <alpha-value>)",
        "moss-soft": "rgb(var(--moss-soft) / <alpha-value>)",
        "moss-deep": "rgb(var(--moss-deep) / <alpha-value>)",
        "moss-deep-text": "rgb(var(--moss-deep-text) / <alpha-value>)",
        danger: "rgb(var(--danger) / <alpha-value>)",
        "danger-soft": "rgb(var(--danger-soft) / <alpha-value>)",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "Arial", "Helvetica", "sans-serif"],
      },
    },
  },
  plugins: [],
};

export default config;
