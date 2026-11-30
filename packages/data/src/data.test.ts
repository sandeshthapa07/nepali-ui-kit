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

describe("formatAddress", async () => {
  const { formatAddress } = await import("./index")
  const address = {
    provinceId: 3,
    districtId: "kathmandu",
    municipality: "Kathmandu",
    ward: 26,
    tole: "Thamel",
    landmark: "Near Garden of Dreams",
    postalCode: "44600",
  }
  test("English", () => {
    expect(formatAddress(address, { lang: "en" })).toBe(
      "Thamel, Kathmandu-26, Kathmandu, Bagmati (Near Garden of Dreams)",
    )
  })
  test("Nepali digits and names, municipality from data", () => {
    const localLevels = [
      {
        id: "kathmandu-metro",
        districtId: "kathmandu",
        type: "metropolitan" as const,
        name: { ne: "काठमाडौं महानगरपालिका", en: "Kathmandu Metropolitan City" },
        wards: 32,
      },
    ]
    expect(
      formatAddress(
        { ...address, municipality: "kathmandu-metro", tole: "ठमेल", landmark: "" },
        { localLevels, omitProvince: true },
      ),
    ).toBe("ठमेल, काठमाडौं महानगरपालिका-२६, काठमाडौं")
  })
})

describe("deliveryZone", async () => {
  const { deliveryZone } = await import("./index")
  test("valley or not, or custom zones", () => {
    expect(deliveryZone({ districtId: "lalitpur" })).toBe("inside-valley")
    expect(deliveryZone({ districtId: "kaski" })).toBe("outside-valley")
    expect(deliveryZone({ districtId: null })).toBeNull()
    const zones = [{ zone: "pokhara", districts: ["kaski"] }]
    expect(deliveryZone({ districtId: "kaski" }, zones, "elsewhere")).toBe("pokhara")
    expect(deliveryZone({ districtId: "jhapa" }, zones, "elsewhere")).toBe("elsewhere")
  })
})
