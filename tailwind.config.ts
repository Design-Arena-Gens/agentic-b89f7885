import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}"
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ["var(--font-ibm-plex-sans)", "system-ui", "sans-serif"]
      },
      colors: {
        brand: {
          50: "#f2f7ff",
          100: "#e6efff",
          200: "#c4d8ff",
          300: "#9cbcff",
          400: "#6f9aff",
          500: "#3b75ff",
          600: "#1c5cf5",
          700: "#1247d0",
          800: "#1039a6",
          900: "#0e3183",
          950: "#091f4f"
        }
      }
    }
  },
  plugins: []
};

export default config;
