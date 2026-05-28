import "dotenv/config";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

const apiPort = process.env.API_PORT ?? "3000";

export default defineConfig({
  root: "apps/web",
  plugins: [react()],
  server: {
    host: "0.0.0.0",
    port: 5173,
    proxy: {
      "/api": `http://localhost:${apiPort}`
    }
  },
  build: {
    outDir: "../../dist/web",
    emptyOutDir: true
  }
});
