import { describe, expect, test } from "vitest"
import { DISTRICTS, formatAddress, loadLocalLevel, loadLocalLevels, PROVINCES } from "./index"
import { getLocalLevel, getLocalLevels, LOCAL_LEVELS } from "./local-levels/all"

describe("local levels", () => {
  test("753 local levels with 6,743 wards, as the ministry counts them", () => {
    expect(LOCAL_LEVELS).toHaveLength(753)
    expect(LOCAL_LEVELS.reduce((sum, level) => sum + level.wards, 0)).toBe(6743)
    const byType: Record<string, number> = {}
    for (const level of LOCAL_LEVELS) byType[level.type] = (byType[level.type] ?? 0) + 1
    expect(byType).toEqual({
      metropolitan: 6,
      "sub-metropolitan": 11,
      municipality: 276,
      "rural-municipality": 460,
    })
  })

  test("every local level belongs to a known district, and every district has some", () => {
    const districtIds = new Set(DISTRICTS.map((district) => district.id))
    for (const level of LOCAL_LEVELS) expect(districtIds.has(level.districtId)).toBe(true)
    for (const district of DISTRICTS) expect(getLocalLevels(district.id).length).toBeGreaterThan(0)
  })

  test("ids are unique and names complete", () => {
    expect(new Set(LOCAL_LEVELS.map((level) => level.id)).size).toBe(753)
    for (const level of LOCAL_LEVELS) {
      expect(
        level.name.ne && level.name.en && level.shortName?.ne && level.shortName?.en,
      ).toBeTruthy()
      expect(level.wards).toBeGreaterThanOrEqual(5)
    }
  })

  test("the six metropolitan cities", () => {
    const metros = LOCAL_LEVELS.filter((level) => level.type === "metropolitan").map(
      (level) => level.shortName?.en,
    )
    expect(metros.sort()).toEqual([
      "Bharatpur",
      "Biratnagar",
      "Birgunj",
      "Kathmandu",
      "Lalitpur",
      "Pokhara",
    ])
  })

  test("Kathmandu district", () => {
    const kathmandu = getLocalLevel("kathmandu-kathmandu")
    expect(kathmandu).toMatchObject({
      type: "metropolitan",
      wards: 32,
      name: { ne: "काठमाडौँ महानगरपालिका", en: "Kathmandu Metropolitan City" },
    })
    expect(getLocalLevels("kathmandu")).toHaveLength(11)
  })

  test("loads per province, on demand", async () => {
    const kaski = await loadLocalLevels("kaski")
    expect(kaski.map((level) => level.shortName?.en)).toContain("Pokhara")
    expect(await loadLocalLevels("nowhere")).toEqual([])
    expect((await loadLocalLevel("kaski-pokhara"))?.wards).toBe(33)
  })

  test("every province's levels load", async () => {
    let total = 0
    for (const province of PROVINCES) {
      for (const district of DISTRICTS.filter((d) => d.provinceId === province.id)) {
        total += (await loadLocalLevels(district.id)).length
      }
    }
    expect(total).toBe(753)
  })

  test("formatAddress names the municipality from the data", () => {
    expect(
      formatAddress(
        {
          provinceId: 3,
          districtId: "kathmandu",
          municipality: "kathmandu-kathmandu",
          ward: 26,
          tole: "Thamel",
        },
        { lang: "en", localLevels: getLocalLevels("kathmandu") },
      ),
    ).toBe("Thamel, Kathmandu Metropolitan City-26, Kathmandu, Bagmati")
  })
})
