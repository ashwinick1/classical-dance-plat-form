
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Local API and uploaded images go to NestJS backend.
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:3000",
      "/uploads": "http://localhost:3000",
    },
  },
});
