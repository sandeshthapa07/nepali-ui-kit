import { fileURLToPath } from "node:url"
import tailwindcss from "@tailwindcss/vite"
import react from "@vitejs/plugin-react"
import { defineConfig } from "vite"

// Built for GitHub Pages at sandeshthapa07.github.io/nepali-ui-kit; `pnpm dev` serves from the root.
export default defineConfig(({ command }) => ({
  base: command === "build" ? "/nepali-ui-kit/" : "/",
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) },
  },
}))
