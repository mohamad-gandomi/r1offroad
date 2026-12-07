import type { Config } from "tailwindcss"

const config: Config = {
  darkMode: ["class"],
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/context/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        r1: {
          dark: "#09090b",
          "dark-bg": "#09090b",
          surface: "#121215",
          "dark-surface": "#121215",
          card: "#18181b",
          border: "#27272a",
          red: "#dc2626",
          "red-hover": "#b91c1c",
          "red-light": "#fef2f2",
          "red-border": "#fca5a5",
          orange: "#dc2626",
          "orange-hover": "#b91c1c",
          "orange-light": "#fef2f2",
          "orange-border": "#fca5a5",
          muted: "#a1a1aa",
          line: "#27272a",
        },
        brand: {
          dark: "#09090b",
          surface: "#121215",
          red: "#dc2626",
          "red-hover": "#b91c1c",
          navy: "#09090b",
          orange: "#dc2626",
          amber: "#ef4444",
          sand: "#27272a",
        },
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "#14221D",
          foreground: "#ffffff",
        },
        accent: {
          DEFAULT: "#EA580C",
          foreground: "#ffffff",
        },
      },
      fontFamily: {
        sans: ["IRANSansXFaNum", "IRANYekanX", "system-ui", "sans-serif"],
        display: ["Morabba", "IRANSansXFaNum", "sans-serif"],
        num: ["IRANSansXFaNum", "IRANYekanX", "sans-serif"],
      },
      maxWidth: {
        app: "450px",
      },
      boxShadow: {
        app: "0 0 0 1px #e2e8f0, 0 10px 25px -5px rgba(20, 34, 29, 0.08)",
      },
    },
  },
  plugins: [],
}

export default config
