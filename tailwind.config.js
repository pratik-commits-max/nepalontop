/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        deep: {
          50: "#f0f6f8",
          100: "#dcebef",
          200: "#b9d6dd",
          300: "#8bbac6",
          400: "#5b99ab",
          500: "#3d7d92",
          600: "#2f6579",
          700: "#285263",
          800: "#1d3c4a",
          900: "#12242e",
          950: "#0c1a24",
        },
        signal: {
          low: "#2e9e6b",
          moderate: "#e0a52e",
          high: "#e06b2e",
          extreme: "#c93a3a",
        },
      },
      boxShadow: {
        card: "0 1px 2px rgba(12,26,36,0.06), 0 8px 24px rgba(12,26,36,0.08)",
      },
      fontFamily: {
        sans: ["Inter", "Segoe UI", "system-ui", "sans-serif"],
      },
    },
  },
  plugins: [],
};
