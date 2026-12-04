/**
 * vite.config.ts — Vite configuration
 *
 * Preact preset with prerendering enabled for GitHub Pages static deployment.
 * Dependencies: @preact/preset-vite, vite
 */

import { defineConfig } from "vite";
import preact from "@preact/preset-vite";
import path from "node:path";

export default defineConfig({
  plugins: [
    preact({
      prerender: { enabled: true },
    }),
  ],
  resolve: {
    alias: {
      "~": path.resolve(__dirname, "src"),
    },
  },
  build: {
    outDir: "dist",
    emptyOutDir: true,
  },
  base: "/",
});