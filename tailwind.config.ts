import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      container: { center: true, padding: "1rem" },
      fontFamily: { sans: ["var(--font-inter)", "system-ui", "sans-serif"] },
      colors: { brand: { DEFAULT: "#06B6D4" } }
    }
  },
  plugins: [],
};
export default config;