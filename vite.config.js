import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { resolve } from "path";

// Chrome Extension MV3 needs:
// 1. A popup bundle (index.html + React app) -> hashed assets are fine here
// 2. A background service worker -> MUST be a single, predictably-named,
//    non-module-hashed file because manifest.json points to it by exact path
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: "dist",
    emptyOutDir: true,
    rollupOptions: {
      input: {
        popup: resolve(__dirname, "index.html"),
        background: resolve(__dirname, "src/background.js")
      },
      output: {
        entryFileNames: (chunk) => {
          // keep background.js unhashed so manifest.json can reference it directly
          return chunk.name === "background"
            ? "background.js"
            : "assets/[name]-[hash].js";
        },
        chunkFileNames: "assets/[name]-[hash].js",
        assetFileNames: "assets/[name]-[hash][extname]"
      }
    }
  }
});
