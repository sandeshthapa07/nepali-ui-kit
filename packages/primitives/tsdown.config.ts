import { defineConfig } from "tsdown"

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "bs-calendar": "src/bs-calendar.ts",
    "period-grid": "src/period-grid.ts",
    "phone-input": "src/phone-input.ts",
  },
  format: ["esm"],
  dts: true,
  clean: true,
  fixedExtension: false,
})
