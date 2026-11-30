import {
  checkId,
  type IdRule,
  type Lang,
  MOBILE_OPERATORS,
  type NepalIdKind,
  type PhoneType,
  parseAmount,
  parseBsInput,
  parsePhone,
  toIsoDate,
} from "@nepali-ui/core"
import { type Address, EMPTY_ADDRESS, getDistrict } from "@nepali-ui/data"

/** The Standard Schema v1 interface (https://standardschema.dev), written out so there's no dependency. */
export interface StandardSchemaV1<Input = unknown, Output = Input> {
  readonly "~standard": {
    readonly version: 1
    readonly vendor: string
    readonly validate: (value: unknown) => StandardResult<Output>
    readonly types?: { readonly input: Input; readonly output: Output }
  }
}

export interface StandardIssue {
  readonly message: string
  readonly path?: readonly PropertyKey[]
}

export type StandardResult<Output> =
  | { readonly value: Output; readonly issues?: undefined }
  | { readonly issues: readonly StandardIssue[] }

/** The value a schema produces, like `z.infer`. */
export type InferOutput<S> = S extends StandardSchemaV1<unknown, infer O> ? O : never

function schema<Input, Output>(
  validate: (value: unknown) => StandardResult<Output>,
): StandardSchemaV1<Input, Output> {
  return { "~standard": { version: 1, vendor: "nepali-ui", validate } }
}

const fail = (
  message: string,
  path?: PropertyKey[],
): { readonly issues: readonly StandardIssue[] } => ({
  issues: [path ? { message, path } : { message }],
})

type Messages<K extends string> = Partial<Record<K, string>>

function pick<K extends string>(
  lang: Lang,
  defaults: Record<Lang, Record<K, string>>,
  overrides: Messages<K> | undefined,
  key: K,
): string {
  return overrides?.[key] ?? defaults[lang][key]
}

interface Common<K extends string> {
  /** Language of the messages. Default `"ne"`. */
  lang?: Lang
  /** Your own message for any issue. */
  messages?: Messages<K>
}

/**
 * Lets a schema accept empty input (`undefined`, `null`, `""`) as `null`, for optional fields.
 *
 * ```ts
 * const schema = optional(phone())
 * ```
 */
export function optional<I, O>(
  inner: StandardSchemaV1<I, O>,
): StandardSchemaV1<I | null | undefined, O | null> {
  return schema<I | null | undefined, O | null>((value) =>
    value === undefined || value === null || value === ""
      ? { value: null }
      : inner["~standard"].validate(value),
  )
}

// Phone

const PHONE_MESSAGES = {
  ne: {
    required: "फोन नम्बर लेख्नुहोस्",
    invalid: "फोन नम्बर मिलेन",
    mobile: "मोबाइल नम्बर लेख्नुहोस्",
    landline: "ल्यान्डलाइन नम्बर लेख्नुहोस्",
  },
  en: {
    required: "Enter a phone number",
    invalid: "This phone number isn't valid",
    mobile: "Enter a mobile number",
    landline: "Enter a landline number",
  },
}

export interface PhoneSchemaOptions extends Common<keyof (typeof PHONE_MESSAGES)["en"]> {
  /** Kinds accepted. Default both. */
  allow?: PhoneType[]
  operators?: Readonly<Record<string, readonly string[]>>
}

/** A Nepali phone number as typed; outputs it as `+977…`. */
export function phone(options: PhoneSchemaOptions = {}): StandardSchemaV1<string, string> {
  const {
    lang = "ne",
    messages,
    allow = ["mobile", "landline"],
    operators = MOBILE_OPERATORS,
  } = options
  const message = (key: keyof (typeof PHONE_MESSAGES)["en"]) =>
    pick(lang, PHONE_MESSAGES, messages, key)
  return schema<string, string>((value) => {
    if (typeof value !== "string" || !value.trim()) return fail(message("required"))
    const info = parsePhone(value, { operators })
    if (!info?.valid || !info.e164) return fail(message("invalid"))
    if (info.type && !allow.includes(info.type)) {
      return fail(message(allow.length === 1 && allow[0] === "landline" ? "landline" : "mobile"))
    }
    return { value: info.e164 }
  })
}

// ID numbers

const ID_NAMES: Record<Lang, Record<NepalIdKind, string>> = {
  ne: {
    pan: "प्यान नम्बर",
    vat: "भ्याट नम्बर",
    citizenship: "नागरिकता नम्बर",
    nid: "राष्ट्रिय परिचय नम्बर",
    passport: "राहदानी नम्बर",
  },
  en: {
    pan: "PAN",
    vat: "VAT number",
    citizenship: "Citizenship number",
    nid: "National ID number",
    passport: "Passport number",
  },
}

export interface IdSchemaOptions extends Common<"required" | "invalid"> {
  /** Your own rule, replacing the built-in one. */
  rule?: IdRule
}

/** A PAN, VAT, citizenship, NID or passport number; outputs the cleaned value. */
export function nepalId(
  kind: NepalIdKind,
  options: IdSchemaOptions = {},
): StandardSchemaV1<string, string> {
  const { lang = "ne", messages, rule } = options
  const name = ID_NAMES[lang][kind]
  const defaults = {
    ne: { required: `${name} लेख्नुहोस्`, invalid: `${name} मिलेन` },
    en: { required: `Enter the ${name}`, invalid: `This ${name} isn't valid` },
  }
  return schema((value) => {
    if (typeof value !== "string" || !value.trim())
      return fail(pick(lang, defaults, messages, "required"))
    const checked = checkId(kind, value, rule)
    return checked.valid
      ? { value: checked.value }
      : fail(pick(lang, defaults, messages, "invalid"))
  })
}

// BS dates

const DATE_MESSAGES = {
  ne: {
    required: "मिति छान्नुहोस्",
    invalid: "मिति मिलेन",
    min: "मिति धेरै पहिलेको भयो",
    max: "मिति धेरै पछिको भयो",
    order: "सुरु मिति अन्त्य मितिभन्दा पहिले हुनुपर्छ",
    maxDays: "दायरा धेरै लामो भयो",
  },
  en: {
    required: "Pick a date",
    invalid: "This date isn't valid",
    min: "This date is too early",
    max: "This date is too late",
    order: "The start must be before the end",
    maxDays: "This range is too long",
  },
}

type DateMessageKey = keyof (typeof DATE_MESSAGES)["en"]

export interface BsDateSchemaOptions extends Common<DateMessageKey> {
  min?: Date
  max?: Date
  /** BS patterns accepted for text input. Default `BS_INPUT_PATTERNS`. */
  patterns?: readonly string[]
}

function toDate(value: unknown, patterns?: readonly string[]): Date | null {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value
  if (typeof value === "string") return parseBsInput(value, patterns)
  return null
}

/** A day: a `Date`, or BS text like `"2082-01-12"` or `"१२ बैशाख २०८२"`. Outputs a `Date`. */
export function bsDate(options: BsDateSchemaOptions = {}): StandardSchemaV1<Date | string, Date> {
  const { lang = "ne", messages, min, max, patterns } = options
  const message = (key: DateMessageKey) => pick(lang, DATE_MESSAGES, messages, key)
  return schema((value) => {
    if (value === undefined || value === null || value === "") return fail(message("required"))
    const date = toDate(value, patterns)
    if (!date) return fail(message("invalid"))
    const iso = toIsoDate(date)
    if (min && iso < toIsoDate(min)) return fail(message("min"))
    if (max && iso > toIsoDate(max)) return fail(message("max"))
    return { value: date }
  })
}

export interface BsDateRangeSchemaOptions extends BsDateSchemaOptions {
  /** Longest range in days, both ends counted. */
  maxDays?: number
}

/** A `{ from, to }` range of days. Outputs Dates, checked for order, bounds and length. */
export function bsDateRange(
  options: BsDateRangeSchemaOptions = {},
): StandardSchemaV1<{ from: Date | string; to: Date | string }, { from: Date; to: Date }> {
  const { lang = "ne", messages, maxDays } = options
  const message = (key: DateMessageKey) => pick(lang, DATE_MESSAGES, messages, key)
  const day = bsDate(options)
  return schema((value) => {
    if (!value || typeof value !== "object") return fail(message("required"))
    const raw = value as { from?: unknown; to?: unknown }
    const from = day["~standard"].validate(raw.from)
    if (from.issues) return { issues: from.issues.map((issue) => ({ ...issue, path: ["from"] })) }
    const to = day["~standard"].validate(raw.to)
    if (to.issues) return { issues: to.issues.map((issue) => ({ ...issue, path: ["to"] })) }
    if (toIsoDate(from.value) > toIsoDate(to.value)) return fail(message("order"), ["to"])
    const days = Math.round((to.value.getTime() - from.value.getTime()) / 86_400_000) + 1
    if (maxDays !== undefined && days > maxDays) return fail(message("maxDays"), ["to"])
    return { value: { from: from.value, to: to.value } }
  })
}

// Amounts

const AMOUNT_MESSAGES = {
  ne: { required: "रकम लेख्नुहोस्", invalid: "रकम मिलेन", min: "रकम धेरै कम भयो", max: "रकम धेरै बढी भयो" },
  en: {
    required: "Enter an amount",
    invalid: "This amount isn't valid",
    min: "This amount is too small",
    max: "This amount is too large",
  },
}

export interface AmountSchemaOptions extends Common<keyof (typeof AMOUNT_MESSAGES)["en"]> {
  min?: number
  max?: number
  /** Most digits after the point. Default `2`. */
  decimals?: number
}

/** An NPR amount: a number, or text like `"1,50,000.50"` or `"रु १,५०,०००"`. Outputs a number. */
export function amount(
  options: AmountSchemaOptions = {},
): StandardSchemaV1<number | string, number> {
  const { lang = "ne", messages, min, max, decimals = 2 } = options
  const message = (key: keyof (typeof AMOUNT_MESSAGES)["en"]) =>
    pick(lang, AMOUNT_MESSAGES, messages, key)
  return schema<number | string, number>((value) => {
    if (value === undefined || value === null || value === "") return fail(message("required"))
    const number =
      typeof value === "number" ? value : typeof value === "string" ? parseAmount(value) : null
    if (number === null || !Number.isFinite(number)) return fail(message("invalid"))
    if (Math.round(number * 10 ** decimals) / 10 ** decimals !== number)
      return fail(message("invalid"))
    if (min !== undefined && number < min) return fail(message("min"))
    if (max !== undefined && number > max) return fail(message("max"))
    return { value: number }
  })
}

// Address

const ADDRESS_MESSAGES = {
  ne: {
    provinceId: "प्रदेश छान्नुहोस्",
    districtId: "जिल्ला छान्नुहोस्",
    municipality: "नगरपालिका / गाउँपालिका लेख्नुहोस्",
    ward: "वडा नं. लेख्नुहोस्",
    tole: "टोल / सडक लेख्नुहोस्",
    landmark: "नजिकको चिनारी लेख्नुहोस्",
    postalCode: "हुलाक कोड लेख्नुहोस्",
    mismatch: "जिल्ला यो प्रदेशमा पर्दैन",
  },
  en: {
    provinceId: "Choose a province",
    districtId: "Choose a district",
    municipality: "Enter the municipality",
    ward: "Enter the ward number",
    tole: "Enter the tole or street",
    landmark: "Enter a landmark",
    postalCode: "Enter the postal code",
    mismatch: "This district isn't in the province",
  },
}

export interface AddressSchemaOptions extends Common<keyof (typeof ADDRESS_MESSAGES)["en"]> {
  /** Fields that must be filled. Default province, district, municipality and ward. */
  required?: readonly (keyof Address)[]
}

/** An `Address` from `AddressFields`, with an issue per missing field, each with its `path`. */
export function address(
  options: AddressSchemaOptions = {},
): StandardSchemaV1<Partial<Address>, Address> {
  const {
    lang = "ne",
    messages,
    required = ["provinceId", "districtId", "municipality", "ward"],
  } = options
  return schema<Partial<Address>, Address>((value) => {
    const input = {
      ...EMPTY_ADDRESS,
      ...(value && typeof value === "object" ? (value as Partial<Address>) : {}),
    }
    const issues: StandardIssue[] = []
    for (const key of required) {
      const field = input[key]
      if (field === null || field === "" || field === undefined) {
        issues.push({ message: pick(lang, ADDRESS_MESSAGES, messages, key), path: [key] })
      }
    }
    if (input.districtId && input.provinceId !== null) {
      const district = getDistrict(input.districtId)
      if (district && district.provinceId !== input.provinceId) {
        issues.push({
          message: pick(lang, ADDRESS_MESSAGES, messages, "mismatch"),
          path: ["districtId"],
        })
      }
    }
    return issues.length > 0 ? { issues } : { value: input }
  })
}
