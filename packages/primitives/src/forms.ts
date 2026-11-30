/**
 * The logic of the address, delivery and payment components, with no framework.
 */
import { addDays, formatBs, type Lang, toIsoDate, WEEKDAYS } from "@nepali-ui/core"
import {
  type Address,
  type District,
  getDistricts,
  type LocalLevel,
  PROVINCES,
  type Province,
} from "@nepali-ui/data"
import { type CalendarEvent, createEventLookup, type EventLookup } from "nepali-day-picker/holidays"
import type { PeriodOption } from "./period-grid"

// Address

/** Labels for each address field and the select placeholder. */
export type AddressFieldName =
  | "province"
  | "district"
  | "municipality"
  | "ward"
  | "tole"
  | "landmark"
  | "postalCode"

export type AddressLabels = Record<AddressFieldName, string> & { choose: string }

export const ADDRESS_LABELS: Readonly<Record<Lang, AddressLabels>> = {
  ne: {
    province: "प्रदेश",
    district: "जिल्ला",
    municipality: "नगरपालिका / गाउँपालिका",
    ward: "वडा नं.",
    tole: "टोल / सडक",
    landmark: "नजिकको चिनारी",
    postalCode: "हुलाक कोड",
    choose: "छान्नुहोस्",
  },
  en: {
    province: "Province",
    district: "District",
    municipality: "Municipality / Rural municipality",
    ward: "Ward no.",
    tole: "Tole / Street",
    landmark: "Landmark",
    postalCode: "Postal code",
    choose: "Select…",
  },
}

/** The `Address` key each field stores, for form names like `shipping.provinceId`. */
export const ADDRESS_FIELD_KEYS: Readonly<Record<AddressFieldName, keyof Address>> = {
  province: "provinceId",
  district: "districtId",
  municipality: "municipality",
  ward: "ward",
  tole: "tole",
  landmark: "landmark",
  postalCode: "postalCode",
}

/**
 * Applies an edit to an address and clears what it invalidates: a new province clears the
 * district, municipality and ward; a new district clears the municipality and ward; a new
 * municipality chosen from data clears the ward.
 */
export function patchAddress(
  previous: Address,
  patch: Partial<Address>,
  options: { localLevels?: boolean } = {},
): Address {
  const next = { ...previous, ...patch }
  if ("provinceId" in patch && patch.provinceId !== previous.provinceId) {
    Object.assign(next, { districtId: null, municipality: "", ward: null })
  } else if ("districtId" in patch && patch.districtId !== previous.districtId) {
    Object.assign(next, { municipality: "", ward: null })
  } else if (
    "municipality" in patch &&
    patch.municipality !== previous.municipality &&
    options.localLevels
  ) {
    next.ward = null
  }
  return next
}

export interface AddressFilter {
  provinces?: readonly number[]
  districts?: readonly string[]
}

/** The provinces and districts an address can choose from, after `filter`. */
export function addressChoices(
  value: Pick<Address, "provinceId">,
  filter: AddressFilter = {},
): { provinces: readonly Province[]; districts: District[] } {
  const { provinces, districts } = filter
  return {
    provinces: provinces ? PROVINCES.filter((p) => provinces.includes(p.id)) : PROVINCES,
    districts:
      value.provinceId === null
        ? []
        : getDistricts(value.provinceId).filter((d) => !districts || districts.includes(d.id)),
  }
}

/** Keeps the digits of a typed ward number, Nepali or English, up to 99. */
export function readWard(text: string): number | null {
  const digits = text.replace(/[०-९]/g, (d) => String("०१२३४५६७८९".indexOf(d))).replace(/\D/g, "")
  return digits ? Math.min(Number(digits), 99) : null
}

/** Ward options 1…n for a local level, labelled in `lang`'s digits. */
export function wardOptions(level: LocalLevel, lang: Lang): { value: string; label: string }[] {
  return Array.from({ length: level.wards }, (_, index) => {
    const n = String(index + 1)
    return {
      value: n,
      label: lang === "ne" ? n.replace(/\d/g, (d) => "०१२३४५६७८९"[Number(d)] ?? d) : n,
    }
  })
}

/** Keeps the digits of a typed postal code, up to five. */
export function readPostalCode(text: string): string {
  return text.replace(/[^\d०-९]/g, "").slice(0, 5)
}

// Shipping and billing

export interface ShippingBillingValue {
  shipping: Address
  /** Equal to `shipping` while `sameAsShipping` is on. */
  billing: Address
  sameAsShipping: boolean
}

export const SHIPPING_BILLING_LABELS: Readonly<
  Record<Lang, { shipping: string; billing: string; same: string }>
> = {
  ne: { shipping: "ढुवानी ठेगाना", billing: "बिलिङ ठेगाना", same: "बिलिङ ठेगाना ढुवानी ठेगाना जस्तै" },
  en: {
    shipping: "Shipping address",
    billing: "Billing address",
    same: "Billing address is the same",
  },
}

/** A new shipping address; billing follows it while `sameAsShipping` is on. */
export function withShipping(value: ShippingBillingValue, shipping: Address): ShippingBillingValue {
  return { ...value, shipping, billing: value.sameAsShipping ? shipping : value.billing }
}

/** Turns "same as shipping" on (billing copies shipping) or off (billing starts empty). */
export function withSameAsShipping(
  value: ShippingBillingValue,
  same: boolean,
  empty: Address,
): ShippingBillingValue {
  return { ...value, sameAsShipping: same, billing: same ? value.shipping : { ...empty } }
}

// Delivery slots

export interface DeliverySlot {
  id: string
  label: string
  disabled?: boolean
}

export interface DeliverySlotValue {
  date: Date
  slot: string | null
}

const SLOT_LABELS: Record<Lang, [string, string, string]> = {
  ne: ["बिहान ९–१२", "दिउँसो १२–३", "बेलुका ३–६"],
  en: ["Morning 9–12", "Afternoon 12–3", "Evening 3–6"],
}

/** Three slots, morning to evening, in `lang`. */
export function getDeliverySlots(lang: Lang = "ne"): DeliverySlot[] {
  const [morning, afternoon, evening] = SLOT_LABELS[lang]
  return [
    { id: "morning", label: morning },
    { id: "afternoon", label: afternoon },
    { id: "evening", label: evening },
  ]
}

const lookups = new WeakMap<readonly CalendarEvent[], EventLookup>()

export interface DeliveryDayOptions {
  days?: number
  startOffset?: number
  events?: readonly CalendarEvent[]
  deliverOnHolidays?: boolean
  deliverOnSaturdays?: boolean
  isDateDisabled?: (date: Date) => boolean
  today?: Date
  lang?: Lang
  digits?: Lang
}

/** The days offered, labelled आज, भोलि, then weekday and BS date; Saturdays and holidays off by default. */
export function deliveryDayOptions(options: DeliveryDayOptions = {}): PeriodOption[] {
  const { days = 7, startOffset = 0, events, lang = "ne", digits = lang } = options
  let lookup: EventLookup | null = null
  if (events?.length) {
    lookup = lookups.get(events) ?? createEventLookup(events)
    lookups.set(events, lookup)
  }
  const now = options.today ?? new Date()
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate())
  return Array.from({ length: days }, (_, index) => {
    const offset = startOffset + index
    const date = addDays(start, offset)
    const holiday = !!lookup?.(date).some((event) => event.type === "holiday")
    const saturday = date.getDay() === 6
    const relative =
      offset === 0
        ? lang === "ne"
          ? "आज"
          : "Today"
        : offset === 1
          ? lang === "ne"
            ? "भोलि"
            : "Tomorrow"
          : null
    let bs = ""
    try {
      bs = formatBs(date, "D MMMM", { lang, digits })
    } catch {
      bs = ""
    }
    const weekday = WEEKDAYS[lang].short[date.getDay()] ?? ""
    return {
      value: toIsoDate(date),
      label: `${relative ?? weekday} · ${bs}`,
      name: `${relative ? `${relative}, ` : ""}${WEEKDAYS[lang].long[date.getDay()]} ${bs}`,
      disabled:
        (holiday && !options.deliverOnHolidays) ||
        (saturday && !options.deliverOnSaturdays) ||
        !!options.isDateDisabled?.(date),
      current: offset === 0,
    }
  })
}

/** The slots of the picked day; all disabled until a day is picked. */
export function deliverySlotOptions(
  slots: readonly DeliverySlot[],
  value: DeliverySlotValue | null,
  isSlotDisabled?: (date: Date, slot: string) => boolean,
): PeriodOption[] {
  return slots.map((slot) => ({
    value: slot.id,
    label: slot.label,
    disabled: !value || !!slot.disabled || !!isSlotDisabled?.(value.date, slot.id),
  }))
}

/** The value after picking a day: the slot is kept when the new day still offers it. */
export function pickDeliveryDay(
  key: string | null,
  value: DeliverySlotValue | null,
  isSlotDisabled?: (date: Date, slot: string) => boolean,
): DeliverySlotValue | null {
  if (!key) return null
  const [y, m, d] = key.split("-").map(Number)
  const date = new Date(y ?? 0, (m ?? 1) - 1, d ?? 1)
  const keep = value?.slot && !isSlotDisabled?.(date, value.slot) ? value.slot : null
  return { date, slot: keep }
}

export const DELIVERY_LABELS: Readonly<Record<Lang, { days: string; slots: string }>> = {
  ne: { days: "डेलिभरी दिन", slots: "समय" },
  en: { days: "Delivery day", slots: "Time" },
}

// Payment methods

/** A way to pay. Bring your own icons: this package ships no payment brands' logos. */
export interface PaymentMethodInfo {
  id: string
  label: string
  description?: string
  disabled?: boolean
}

export type PaymentMethodId = "esewa" | "khalti" | "connectips" | "fonepay" | "card" | "cod"

const PAYMENT_NAMES: Record<
  PaymentMethodId,
  Record<Lang, { label: string; description: string }>
> = {
  esewa: {
    ne: { label: "ई-सेवा", description: "ई-सेवा वालेटबाट तिर्नुहोस्" },
    en: { label: "eSewa", description: "Pay from your eSewa wallet" },
  },
  khalti: {
    ne: { label: "खल्ती", description: "खल्ती वालेटबाट तिर्नुहोस्" },
    en: { label: "Khalti", description: "Pay from your Khalti wallet" },
  },
  connectips: {
    ne: { label: "कनेक्ट आईपीएस", description: "बैंक खाताबाट सिधै" },
    en: { label: "connectIPS", description: "Straight from your bank account" },
  },
  fonepay: {
    ne: { label: "फोनपे QR", description: "बैंकको एपले QR स्क्यान गर्नुहोस्" },
    en: { label: "Fonepay QR", description: "Scan the QR with your bank's app" },
  },
  card: {
    ne: { label: "कार्ड", description: "डेबिट वा क्रेडिट कार्ड" },
    en: { label: "Card", description: "Debit or credit card" },
  },
  cod: {
    ne: { label: "डेलिभरीमा भुक्तानी", description: "सामान पाउँदा नगद तिर्नुहोस्" },
    en: { label: "Cash on delivery", description: "Pay cash when it arrives" },
  },
}

/** Ready-made methods with names in `lang`; drop the ones you don't offer. */
export function getPaymentMethods(
  lang: Lang = "ne",
  ids: readonly PaymentMethodId[] = ["esewa", "khalti", "connectips", "fonepay", "card", "cod"],
): PaymentMethodInfo[] {
  return ids.map((id) => ({ id, ...PAYMENT_NAMES[id][lang] }))
}
