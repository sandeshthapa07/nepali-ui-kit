/** A script for names: Nepali (Devanagari) or English. */
export type Lang = "ne" | "en"

/** A name in both scripts. */
export interface LocalizedName {
  ne: string
  en: string
}

export interface Province {
  /** The province's official number, 1–7. */
  id: number
  name: LocalizedName
  /** The provincial capital. */
  capital: LocalizedName
}

export interface District {
  /** A stable slug, such as `"kathmandu"`. Store this, not the name. */
  id: string
  provinceId: number
  name: LocalizedName
}

/** Kinds of local level, for the municipality data that ships in a later version. */
export type LocalLevelType =
  | "metropolitan"
  | "sub-metropolitan"
  | "municipality"
  | "rural-municipality"

export interface LocalLevel {
  id: string
  districtId: string
  type: LocalLevelType
  /** The full name with its type: "काठमाडौं महानगरपालिका", "Kathmandu Metropolitan City". */
  name: LocalizedName
  /** The name alone: "काठमाडौं", "Kathmandu". */
  shortName?: LocalizedName
  /** Number of wards. */
  wards: number
}
