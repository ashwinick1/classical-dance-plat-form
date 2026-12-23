import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// /api calls and uploaded images (/uploads) go to the NestJS backend while developing
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/api": "http://localhost:3000",
      "/uploads": { target: "http://localhost:3000", rewrite: (path) => "/api" + path },
    },
  },
});
