import type { Config } from "tailwindcss";

export default {
  darkMode: "class",
  content: ["./apps/web/index.html", "./apps/web/src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      fontFamily: {
        sans: ["Inter", "ui-sans-serif", "system-ui", "sans-serif"]
      },
      colors: {
        ink: "#15202b",
        graphite: "#27313c",
        mint: "#0f9f7a",
        coral: "#e85d5a",
        paper: "#f7f8fa"
      }
    }
  },
  plugins: []
} satisfies Config;
