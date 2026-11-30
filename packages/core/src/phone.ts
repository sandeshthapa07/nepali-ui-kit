import { toAsciiDigits } from "./digits"

export type PhoneType = "mobile" | "landline"

/** Mobile operators and the first three digits of their numbers. Pass your own to `parsePhone` when ranges change. */
export const MOBILE_OPERATORS: Readonly<Record<string, readonly string[]>> = {
  ntc: ["984", "985", "986", "974", "975", "976"],
  ncell: ["980", "981", "982", "970"],
  smartcell: ["961", "962", "988"],
  utl: ["972"],
}

export interface PhoneInfo {
  /** The number without +977 or the trunk 0, ASCII digits only: `"9841234567"`, `"14123456"`. */
  national: string
  /** `+977` and the national number, or `null` until the number is complete and valid. */
  e164: string | null
  /** `"mobile"` for numbers starting with 9, else `"landline"`; `null` while too short to tell. */
  type: PhoneType | null
  /** The mobile operator from the prefix, such as `"ntc"`, or `null` when unknown or not mobile. */
  operator: string | null
  /** A landline's area code with its trunk 0: `"01"` for Kathmandu valley, `"061"` for Pokhara. */
  areaCode: string | null
  /** A complete mobile (10 digits) or landline (8 digits) number. */
  valid: boolean
}

export interface ParsePhoneOptions {
  /** Default `MOBILE_OPERATORS`. */
  operators?: Readonly<Record<string, readonly string[]>>
}

/** Digits only, with Nepali digits made ASCII and a leading +977, 00977 or trunk 0 removed. */
export function normalizePhone(text: string): string {
  let digits = toAsciiDigits(text).replace(/\D/g, "")
  if (/^(00)?977/.test(digits) && digits.replace(/^(00)?977/, "").length >= 8) {
    digits = digits.replace(/^(00)?977/, "")
  }
  return digits.replace(/^0+/, "")
}

/**
 * Reads a Nepali phone number as typed, including partial input, so a field can show the
 * operator while someone types. Returns `null` for empty input.
 *
 * ```ts
 * parsePhone("+977 984-1234567") // { national: "9841234567", e164: "+9779841234567", type: "mobile", operator: "ntc", valid: true, … }
 * parsePhone("01-4123456")       // { national: "14123456", type: "landline", areaCode: "01", valid: true, … }
 * ```
 */
export function parsePhone(text: string, options: ParsePhoneOptions = {}): PhoneInfo | null {
  const operators = options.operators ?? MOBILE_OPERATORS
  const national = normalizePhone(text)
  if (!national) return null
  const type: PhoneType | null = national.startsWith("9") ? "mobile" : "landline"
  let operator: string | null = null
  let areaCode: string | null = null
  let valid = false
  if (type === "mobile") {
    const prefix = national.slice(0, 3)
    for (const [name, prefixes] of Object.entries(operators)) {
      if (prefixes.includes(prefix)) operator = name
    }
    valid = /^9[678]\d{8}$/.test(national)
  } else {
    areaCode = national.startsWith("1")
      ? "01"
      : national.length >= 2
        ? `0${national.slice(0, 2)}`
        : null
    valid = /^[1-8]\d{7}$/.test(national)
  }
  return { national, e164: valid ? `+977${national}` : null, type, operator, areaCode, valid }
}

export interface FormatPhoneOptions {
  /** Starts with `+977 ` instead of the trunk 0 for landlines. Default `false`. */
  international?: boolean
}

/**
 * Writes a number the way people read it: `984-1234567`, `01-4123456`, `061-123456`, or with
 * `international`, `+977 984-1234567`. Incomplete numbers are returned as digits.
 */
export function formatPhone(text: string, options: FormatPhoneOptions = {}): string {
  const info = parsePhone(text)
  if (!info) return ""
  if (!info.valid) return info.national
  const prefix = options.international ? "+977 " : ""
  if (info.type === "mobile") {
    return `${prefix}${info.national.slice(0, 3)}-${info.national.slice(3)}`
  }
  const areaLength = info.national.startsWith("1") ? 1 : 2
  const area = info.national.slice(0, areaLength)
  const local = info.national.slice(areaLength)
  return `${options.international ? prefix : "0"}${area}-${local}`
}
