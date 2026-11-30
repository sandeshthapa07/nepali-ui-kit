import { describe, expect, test } from "vitest"
import { DISTRICTS, getDistrict, getDistricts, getProvince, PROVINCES } from "./index"

describe("address data", () => {
  test("7 provinces and 77 districts", () => {
    expect(PROVINCES).toHaveLength(7)
    expect(DISTRICTS).toHaveLength(77)
  })

  test("district counts per province", () => {
    const counts = PROVINCES.map((province) => getDistricts(province.id).length)
    expect(counts).toEqual([14, 8, 13, 11, 12, 10, 9])
  })

  test("ids are unique and every district has a province", () => {
    expect(new Set(DISTRICTS.map((district) => district.id)).size).toBe(77)
    for (const district of DISTRICTS) {
      expect(getProvince(district.provinceId)).toBeDefined()
      expect(district.name.ne).not.toBe("")
    }
  })

  test("lookups", () => {
    expect(getDistrict("kathmandu")?.name.ne).toBe("काठमाडौं")
    expect(getProvince(3)?.name.en).toBe("Bagmati")
  })
})
