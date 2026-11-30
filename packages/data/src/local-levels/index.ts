import { DISTRICTS } from "../districts"
import type { LocalLevel } from "../types"

/**
 * Nepal's 753 local levels (metropolitan and sub-metropolitan cities, municipalities and rural
 * municipalities) with their ward counts, one file per province, loaded when first asked for.
 * Data: nepali-canonical (CC BY 4.0), checked against the postal directory; see sources/NOTICE.md.
 */
const PROVINCE_FILES: Record<number, () => Promise<{ LOCAL_LEVELS: readonly LocalLevel[] }>> = {
  1: () => import("./province-1"),
  2: () => import("./province-2"),
  3: () => import("./province-3"),
  4: () => import("./province-4"),
  5: () => import("./province-5"),
  6: () => import("./province-6"),
  7: () => import("./province-7"),
}

const loaded = new Map<number, Promise<readonly LocalLevel[]>>()

/** The local levels of a province, 1–7. Each province's file loads once. */
export function loadProvinceLocalLevels(provinceId: number): Promise<readonly LocalLevel[]> {
  let levels = loaded.get(provinceId)
  if (!levels) {
    const file = PROVINCE_FILES[provinceId]
    if (!file) return Promise.resolve([])
    levels = file().then((module) => module.LOCAL_LEVELS)
    loaded.set(provinceId, levels)
  }
  return levels
}

/**
 * The local levels of a district, by its id. Pass it as `localLevels` to `AddressFields` to turn
 * the municipality and ward fields into selects:
 *
 * ```tsx
 * import { loadLocalLevels } from "@nepali-ui/data"
 * <AddressFields localLevels={loadLocalLevels} />
 * ```
 */
export async function loadLocalLevels(districtId: string): Promise<LocalLevel[]> {
  const district = DISTRICTS.find((item) => item.id === districtId)
  if (!district) return []
  const levels = await loadProvinceLocalLevels(district.provinceId)
  return levels.filter((level) => level.districtId === districtId)
}

/** A local level by its id, such as `"kathmandu-kathmandu"`, or `undefined`. */
export async function loadLocalLevel(id: string): Promise<LocalLevel | undefined> {
  const district = DISTRICTS.filter((item) => id.startsWith(`${item.id}-`)).sort(
    (a, b) => b.id.length - a.id.length,
  )[0]
  if (!district) return undefined
  return (await loadLocalLevels(district.id)).find((level) => level.id === id)
}

/** All 753, from every province's file. */
export async function loadAllLocalLevels(): Promise<LocalLevel[]> {
  const all = await Promise.all([1, 2, 3, 4, 5, 6, 7].map(loadProvinceLocalLevels))
  return all.flat()
}
