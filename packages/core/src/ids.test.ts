import { describe, expect, test } from "vitest"
import { checkId } from "./index"

describe("checkId", () => {
  test("PAN and VAT are 9 digits, Nepali digits allowed", () => {
    expect(checkId("pan", "१२३४५६७८९")).toEqual({
      value: "123456789",
      formatted: "123456789",
      valid: true,
    })
    expect(checkId("vat", "12345")).toMatchObject({ valid: false })
    expect(checkId("pan", "1234567890").value).toBe("123456789")
  })
  test("NID groups as 3-3-3-1", () => {
    expect(checkId("nid", "1234567890")).toEqual({
      value: "1234567890",
      formatted: "123-456-789-0",
      valid: true,
    })
    expect(checkId("nid", "12345").formatted).toBe("123-45")
  })
  test("citizenship keeps groups", () => {
    expect(checkId("citizenship", "२७-०१-७३-०१२३४")).toMatchObject({
      value: "27-01-73-01234",
      valid: true,
    })
    expect(checkId("citizenship", "27--01//73")).toMatchObject({ value: "27-01/73", valid: true })
    expect(checkId("citizenship", "abc").valid).toBe(false)
  })
  test("passport", () => {
    expect(checkId("passport", "pa 123 4567")).toMatchObject({ value: "PA1234567", valid: true })
    expect(checkId("passport", "1234567").valid).toBe(false)
  })
})
