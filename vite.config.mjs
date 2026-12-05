import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { nexusGateway } from "./src/nexus/vite-gateway.mjs";

export default defineConfig({
  plugins: [react(), nexusGateway()],
  server: { host: "127.0.0.1" },
  preview: { host: "127.0.0.1" },
  build: {
    outDir: "dist",
  },
});
