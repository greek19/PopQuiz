import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
export default defineConfig({
  build: { assetsInlineLimit: 65536, outDir: "docs" },
  base: "./",
  plugins: [vue()],
});
