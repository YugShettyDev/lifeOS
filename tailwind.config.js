/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    extend: {
      colors: {
        canvas: "rgb(var(--bg-canvas) / <alpha-value>)",
        card: "rgb(var(--bg-card) / <alpha-value>)",
        elevated: "rgb(var(--bg-elevated) / <alpha-value>)",
        borderline: "rgb(var(--border-color) / <alpha-value>)",
        ink: "rgb(var(--text-primary) / <alpha-value>)",
        muted: "rgb(var(--text-muted) / <alpha-value>)",
        accent: "rgb(var(--accent) / <alpha-value>)",
        "accent-ink": "rgb(var(--accent-ink) / <alpha-value>)",
        secondary: "rgb(var(--secondary) / <alpha-value>)",
        clay: "rgb(var(--warm-clay) / <alpha-value>)",
        success: "rgb(var(--success) / <alpha-value>)",
        danger: "rgb(var(--danger) / <alpha-value>)",
      },
      fontFamily: {
        sans: [
          '"Plus Jakarta Sans"',
          '"Inter"',
          '"Segoe UI Variable Text"',
          '"Segoe UI"',
          "system-ui",
          "-apple-system",
          "sans-serif",
        ],
        mono: [
          '"JetBrains Mono"',
          '"Cascadia Code"',
          '"Cascadia Mono"',
          "ui-monospace",
          "SFMono-Regular",
          "monospace",
        ],
      },
      boxShadow: {
        soft: "0 8px 30px -12px rgba(0, 0, 0, 0.35)",
        card: "0 1px 0 rgba(255,255,255,0.04) inset, 0 10px 28px -18px rgba(0, 0, 0, 0.45)",
        glow: "0 0 0 1px rgb(var(--accent) / 0.3), 0 8px 28px -10px rgb(var(--accent) / 0.25)",
      },
      borderRadius: {
        xl2: "1.125rem",
      },
    },
  },
  plugins: [],
};
