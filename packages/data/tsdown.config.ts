import { defineConfig } from "tsdown"

export default defineConfig({
  entry: { index: "src/index.ts", "local-levels": "src/local-levels/all.ts" },
  format: ["esm"],
  dts: true,
  clean: true,
  fixedExtension: false,
})
