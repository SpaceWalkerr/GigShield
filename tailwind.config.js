/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  corePlugins: {
    // the look lives in src/styles; Tailwind is only used for layout
    preflight: true,
  },
  theme: {
    extend: {
      colors: {
        ink: { DEFAULT: "var(--ink)", 2: "var(--ink-2)", 3: "var(--ink-3)" },
        ground: "var(--ground)",
        slab: "var(--slab)",
        line: "var(--line)",
        tarp: { DEFAULT: "var(--tarp)", deep: "var(--tarp-deep)", night: "var(--tarp-night)" },
        shade: { 1: "var(--shade-1)", 2: "var(--shade-2)", 3: "var(--shade-3)" },
        rope: { DEFAULT: "var(--rope)", ink: "var(--rope-ink)", deep: "var(--rope-deep)" },
      },
      fontFamily: {
        sans: "var(--body)",
        display: "var(--display)",
      },
    },
  },
  plugins: [],
};
