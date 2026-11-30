import { describe, expect, test } from "vitest"
import {
  formatAmountInput,
  getRangePresets,
  maskBsDate,
  parseBsInput,
  rangeForPreset,
  toIsoDate,
} from "./index"

// Fri 25 April 2025 is 12 Baisakh 2082, in FY 2081/82.
const TODAY = new Date(2025, 3, 25)

describe("maskBsDate", () => {
  test("inserts dashes and keeps the script", () => {
    expect(maskBsDate("2082")).toBe("2082")
    expect(maskBsDate("2082-")).toBe("2082-")
    expect(maskBsDate("208201")).toBe("2082-01")
    expect(maskBsDate("20820112")).toBe("2082-01-12")
    expect(maskBsDate("२०८२०११२")).toBe("२०८२-०१-१२")
    expect(maskBsDate("2082011299")).toBe("2082-01-12")
  })
})

describe("parseBsInput", () => {
  test("several patterns and scripts", () => {
    const expected = TODAY.getTime()
    expect(parseBsInput("2082-01-12")?.getTime()).toBe(expected)
    expect(parseBsInput("२०८२/०१/१२")?.getTime()).toBe(expected)
    expect(parseBsInput("12/01/2082")?.getTime()).toBe(expected)
    expect(parseBsInput("12 Baisakh 2082")?.getTime()).toBe(expected)
    expect(parseBsInput("2082-01-40")).toBeNull()
    expect(parseBsInput("")).toBeNull()
  })
})

describe("formatAmountInput", () => {
  test("groups while typing", () => {
    expect(formatAmountInput("150000")).toBe("1,50,000")
    expect(formatAmountInput("150000.")).toBe("1,50,000.")
    expect(formatAmountInput("1,50,000.567")).toBe("1,50,000.56")
    expect(formatAmountInput("१२३४")).toBe("१,२३४")
    expect(formatAmountInput("abc")).toBe("")
    expect(formatAmountInput("0012")).toBe("12")
    expect(formatAmountInput(".5")).toBe("0.5")
    expect(formatAmountInput("12.5", { decimals: 0 })).toBe("12")
  })
})

describe("range presets", () => {
  const iso = (range: { from: Date; to: Date }) => [toIsoDate(range.from), toIsoDate(range.to)]
  test("BS month and fiscal year", () => {
    // Baisakh 2082 runs 14 April – 14 May 2025.
    expect(iso(rangeForPreset("this-month", TODAY))).toEqual(["2025-04-14", "2025-05-14"])
    // FY 2081/82 runs 16 July 2024 – 16 July 2025.
    expect(iso(rangeForPreset("this-fiscal-year", TODAY))).toEqual(["2024-07-16", "2025-07-16"])
    expect(iso(rangeForPreset("last-7-days", TODAY))).toEqual(["2025-04-19", "2025-04-25"])
  })
  test("labels", () => {
    const presets = getRangePresets({ lang: "en", today: TODAY })
    expect(presets.map((preset) => preset.label)).toContain("This fiscal year")
  })
})
