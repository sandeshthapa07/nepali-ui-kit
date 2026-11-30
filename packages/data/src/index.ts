import { DISTRICTS } from "./districts"
import { PROVINCES } from "./provinces"
import type { District, Lang, LocalizedName, Province } from "./types"

export type { District, Lang, LocalizedName, LocalLevel, LocalLevelType, Province } from "./types"
export { DISTRICTS, PROVINCES }

/** A province by its number, 1–7. */
export function getProvince(id: number): Province | undefined {
  return PROVINCES.find((province) => province.id === id)
}

/** A district by its slug, such as `"kathmandu"`. */
export function getDistrict(id: string): District | undefined {
  return DISTRICTS.find((district) => district.id === id)
}

/** The districts of a province, or all 77 when `provinceId` is left out. */
export function getDistricts(provinceId?: number): District[] {
  return provinceId === undefined
    ? [...DISTRICTS]
    : DISTRICTS.filter((district) => district.provinceId === provinceId)
}

/** The name in `lang`. */
export function localName(item: { name: LocalizedName }, lang: Lang): string {
  return item.name[lang]
}
export {
  type Address,
  type DeliveryZone,
  deliveryZone,
  EMPTY_ADDRESS,
  type FormatAddressOptions,
  formatAddress,
  KATHMANDU_VALLEY_DISTRICTS,
  type LocalLevelSource,
} from "./address"
export {
  loadAllLocalLevels,
  loadLocalLevel,
  loadLocalLevels,
  loadProvinceLocalLevels,
} from "./local-levels"
