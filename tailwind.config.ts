import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#F2F8F7",
          100: "#E6F1EE",
          200: "#C7E2DC",
          300: "#9CCBC0",
          400: "#69AEA0",
          500: "#3E8F7F",
          600: "#2A7467",
          700: "#1F6A5A",
          800: "#1A5448",
          900: "#163F37",
        },
        paper: "#F7F6F2",
        ink: "#1C2430",
        muted: "#5E6B7A",
        line: "#D9DEE3",
      },
      fontFamily: {
        sans: ["var(--font-sans)", "ui-sans-serif", "system-ui", "sans-serif"],
        serif: ["var(--font-serif)", "ui-serif", "Georgia", "serif"],
      },
      boxShadow: {
        card: "0 1px 2px rgba(28,36,48,.04), 0 6px 16px rgba(28,36,48,.04)",
      },
      borderRadius: {
        xl: "0.875rem",
      },
    },
  },
  plugins: [],
};

export default config;
