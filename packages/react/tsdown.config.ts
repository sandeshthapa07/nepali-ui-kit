import { defineConfig } from "tsdown"

export default defineConfig({
  entry: {
    index: "src/index.ts",
    "address/index": "src/address/index.ts",
    "checkout/index": "src/checkout/index.ts",
    "text-input/index": "src/text-input/index.ts",
    "currency-input/index": "src/currency-input/index.ts",
    "date-input/index": "src/date-input/index.ts",
    "date-range-picker/index": "src/date-range-picker/index.ts",
    "id-input/index": "src/id-input/index.ts",
    "period-picker/index": "src/period-picker/index.ts",
    "bs-calendar/index": "src/bs-calendar/index.ts",
    "date-picker/index": "src/date-picker/index.ts",
    "phone-input/index": "src/phone-input/index.ts",
    provider: "src/provider.tsx",
  },
  format: ["esm"],
  dts: true,
  clean: true,
  fixedExtension: false,
  // Each entry starts with "use client", which the bundler keeps; the shared chunks it imports
  // don't need one, so the warning about dropping it there is noise.
  inputOptions: {
    onLog(level, log, handler) {
      if (log.code === "MODULE_LEVEL_DIRECTIVE") return
      handler(level, log)
    },
  },
})
