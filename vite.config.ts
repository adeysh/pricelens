import { defineConfig } from "vite";
import { resolve } from "path";

export default defineConfig({
  root: "src",

  publicDir: "../public",

  build: {
    outDir: "../dist",
    emptyOutDir: true,

    rollupOptions: {
      input: {
        popup: resolve(import.meta.dirname, "src/popup.html"),
        content: resolve(import.meta.dirname, "src/content/content.ts"),
        background: resolve(
          import.meta.dirname,
          "src/background/service-worker.ts",
        ),
      },

      output: {
        entryFileNames: "[name].js",
        chunkFileNames: "chunks/[name].js",
        assetFileNames: "assets/[name].[ext]",
      },
    },
  },
});
