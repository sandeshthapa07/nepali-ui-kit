import { describe, expect, test } from "vitest"
import {
  addBsMonths,
  amountInWords,
  formatNpr,
  formatPhone,
  fromIsoDate,
  groupDigits,
  numberToWords,
  parseAmount,
  parsePhone,
  toIsoDate,
} from "./index"

describe("groupDigits", () => {
  test("lakh grouping", () => {
    expect(groupDigits("100")).toBe("100")
    expect(groupDigits("1000")).toBe("1,000")
    expect(groupDigits("100000")).toBe("1,00,000")
    expect(groupDigits("12345678")).toBe("1,23,45,678")
  })
  test("international grouping", () => {
    expect(groupDigits("12345678", "international")).toBe("12,345,678")
  })
})

describe("formatNpr", () => {
  test("defaults", () => {
    expect(formatNpr(150000)).toBe("1,50,000.00")
    expect(formatNpr(-1234.5)).toBe("-1,234.50")
  })
  test("symbol, Nepali digits and whole amounts", () => {
    expect(formatNpr(150000, { symbol: "रु", digits: "ne", trimZeroDecimals: true })).toBe(
      "रु १,५०,०००",
    )
  })
  test("never prints -0", () => {
    expect(formatNpr(-0.001)).toBe("0.00")
  })
})

describe("parseAmount", () => {
  test("reads grouped, prefixed and Nepali input", () => {
    expect(parseAmount("1,50,000.50")).toBe(150000.5)
    expect(parseAmount("रु १,५०,०००")).toBe(150000)
    expect(parseAmount("Rs. 2,000")).toBe(2000)
    expect(parseAmount("abc")).toBeNull()
    expect(parseAmount("")).toBeNull()
  })
})

describe("numberToWords", () => {
  test("English, lakh scale", () => {
    expect(numberToWords(0)).toBe("Zero")
    expect(numberToWords(45)).toBe("Forty Five")
    expect(numberToWords(150000)).toBe("One Lakh Fifty Thousand")
    expect(numberToWords(12345678)).toBe(
      "One Crore Twenty Three Lakh Forty Five Thousand Six Hundred Seventy Eight",
    )
  })
  test("Nepali", () => {
    expect(numberToWords(150000, { lang: "ne" })).toBe("एक लाख पचास हजार")
    expect(numberToWords(99, { lang: "ne" })).toBe("उनान्सय")
  })
  test("rejects fractions", () => {
    expect(() => numberToWords(1.5)).toThrow(RangeError)
  })
})

describe("amountInWords", () => {
  test("rupees and paisa", () => {
    expect(amountInWords(1500.5)).toBe("One Thousand Five Hundred Rupees and Fifty Paisa Only")
    expect(amountInWords(1500.5, { lang: "ne" })).toBe("एक हजार पाँच सय रुपैयाँ पचास पैसा मात्र")
    expect(amountInWords(0.25, { only: false })).toBe("Twenty Five Paisa")
    expect(amountInWords(0)).toBe("Zero Rupees Only")
  })
})

describe("parsePhone", () => {
  test("mobile with country code", () => {
    expect(parsePhone("+977 984-1234567")).toEqual({
      national: "9841234567",
      e164: "+9779841234567",
      type: "mobile",
      operator: "ntc",
      areaCode: null,
      valid: true,
    })
  })
  test("Nepali digits and Ncell", () => {
    expect(parsePhone("९८०१२३४५६७")?.operator).toBe("ncell")
  })
  test("partial input still finds the operator", () => {
    const info = parsePhone("981")
    expect(info?.operator).toBe("ncell")
    expect(info?.valid).toBe(false)
    expect(info?.e164).toBeNull()
  })
  test("landlines", () => {
    expect(parsePhone("01-4123456")).toMatchObject({
      national: "14123456",
      type: "landline",
      areaCode: "01",
      valid: true,
    })
    expect(parsePhone("061-123456")).toMatchObject({
      national: "61123456",
      areaCode: "061",
      valid: true,
    })
  })
  test("empty", () => {
    expect(parsePhone("  ")).toBeNull()
  })
})

describe("formatPhone", () => {
  test("mobile and landline", () => {
    expect(formatPhone("9841234567")).toBe("984-1234567")
    expect(formatPhone("9841234567", { international: true })).toBe("+977 984-1234567")
    expect(formatPhone("014123456")).toBe("01-4123456")
    expect(formatPhone("061123456")).toBe("061-123456")
    expect(formatPhone("98412")).toBe("98412")
  })
})

describe("dates", () => {
  test("ISO round trip in local time", () => {
    const date = new Date(2025, 3, 25)
    expect(toIsoDate(date)).toBe("2025-04-25")
    expect(fromIsoDate("2025-04-25")?.getTime()).toBe(date.getTime())
    expect(fromIsoDate("2025-02-30")).toBeNull()
  })
  test("BS months across years", () => {
    expect(addBsMonths({ year: 2082, month: 12 }, 1)).toEqual({ year: 2083, month: 1 })
    expect(addBsMonths({ year: 2083, month: 1 }, -1)).toEqual({ year: 2082, month: 12 })
  })
})
