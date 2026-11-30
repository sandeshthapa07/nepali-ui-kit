import { DISTRICTS } from "./districts"
import { PROVINCES } from "./provinces"
import type { Lang, LocalLevel } from "./types"

/** A Nepali address as forms store it: ids for the administrative levels, text for the rest. */
export interface Address {
  /** Province number, 1–7. */
  provinceId: number | null
  /** District slug, such as `"kathmandu"`. */
  districtId: string | null
  /** A local level's id from your data, or the municipality's name when typed. */
  municipality: string
  ward: number | null
  /** Tole, street or house. */
  tole: string
  /** Nearby landmark; deliveries in Nepal often depend on it. */
  landmark: string
  postalCode: string
}

export const EMPTY_ADDRESS: Readonly<Address> = {
  provinceId: null,
  districtId: null,
  municipality: "",
  ward: null,
  tole: "",
  landmark: "",
  postalCode: "",
}

/**
 * Where municipality data comes from. Return the local levels of a district, at once or as a
 * Promise, so a large dataset can load per district.
 */
export type LocalLevelSource = (
  districtId: string,
) => readonly LocalLevel[] | Promise<readonly LocalLevel[]>

export interface FormatAddressOptions {
  /** Default `"ne"`. */
  lang?: Lang
  /** Looks up a municipality id to name it; without it the stored text is shown as is. */
  localLevels?: readonly LocalLevel[]
  /** Leaves the province out, as most labels do. Default `false`. */
  omitProvince?: boolean
  /** Between parts. Default `", "`. */
  separator?: string
}

/**
 * One line for a label or a summary, smallest place first:
 * `"Thamel, Kathmandu-26, Kathmandu, Bagmati"` or `"ठमेल, काठमाडौं-२६, …"`.
 */
export function formatAddress(
  address: Partial<Address>,
  options: FormatAddressOptions = {},
): string {
  const { lang = "ne", localLevels, omitProvince = false, separator = ", " } = options
  const district = DISTRICTS.find((item) => item.id === address.districtId)
  const province = PROVINCES.find((item) => item.id === address.provinceId)
  const level = localLevels?.find((item) => item.id === address.municipality)
  const municipality = level ? level.name[lang] : (address.municipality ?? "").trim()
  const ward = address.ward ? String(address.ward) : ""
  const digits = (text: string) =>
    lang === "ne" ? text.replace(/\d/g, (d) => "०१२३४५६७८९"[Number(d)] ?? d) : text
  const parts = [
    address.tole?.trim(),
    municipality && (ward ? `${municipality}-${digits(ward)}` : municipality),
    district?.name[lang],
    omitProvince ? undefined : province?.name[lang],
  ]
  const line = parts.filter((part): part is string => !!part).join(separator)
  const landmark = address.landmark?.trim()
  return landmark ? `${line} (${landmark})` : line
}

/** The three districts of the Kathmandu valley, where many shops price delivery differently. */
export const KATHMANDU_VALLEY_DISTRICTS: readonly string[] = ["kathmandu", "lalitpur", "bhaktapur"]

export type DeliveryZone = "inside-valley" | "outside-valley"

/**
 * Inside or outside the Kathmandu valley, from the address's district, or `null` before one is
 * chosen. Pass your own `zones` to price other areas: the first zone listing the district wins.
 */
export function deliveryZone<Zone extends string = DeliveryZone>(
  address: Pick<Address, "districtId">,
  zones?: ReadonlyArray<{ zone: Zone; districts: readonly string[] }>,
  fallback?: Zone,
): Zone | null {
  if (!address.districtId) return null
  if (zones) {
    return (
      zones.find((item) => item.districts.includes(address.districtId as string))?.zone ??
      fallback ??
      null
    )
  }
  return (
    KATHMANDU_VALLEY_DISTRICTS.includes(address.districtId) ? "inside-valley" : "outside-valley"
  ) as Zone
}
