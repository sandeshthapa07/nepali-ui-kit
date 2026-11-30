import { toAsciiDigits } from "./digits"

/** Nepali identity and tax numbers the ID inputs know. */
export type NepalIdKind = "pan" | "vat" | "citizenship" | "nid" | "passport"

export interface IdRule {
  /** Cleans typed text: Nepali digits to ASCII, case, stray characters. */
  normalize: (text: string) => string
  /** Whether a normalized value is complete and well formed. */
  valid: (normalized: string) => boolean
  /** How a normalized value is shown while typing and after. */
  format: (normalized: string) => string
  /** Most characters the normalized value can have. */
  maxLength: number
  /** Phone keypad or full keyboard. */
  inputMode: "numeric" | "text"
}

const digitsOnly = (text: string) => toAsciiDigits(text).replace(/\D/g, "")

function grouped(sizes: number[]) {
  return (value: string) => {
    const parts: string[] = []
    let index = 0
    for (const size of sizes) {
      if (index >= value.length) break
      parts.push(value.slice(index, index + size))
      index += size
    }
    if (index < value.length) parts.push(value.slice(index))
    return parts.join("-")
  }
}

/**
 * The rules each kind follows. They are deliberately plain, and you can replace any of them
 * through `rules` wherever they're used; check them against the issuing office's current format.
 *
 * - `pan`, `vat`: 9 digits (a VAT number is the business's PAN).
 * - `citizenship`: digits with `-` or `/` between groups, as printed on the certificate; formats
 *   differ by district and year, so only the characters are checked.
 * - `nid`: the National Identity Number, 10 digits, shown as 123-456-789-0.
 * - `passport`: one or two letters and 6–8 digits, such as PA1234567.
 */
export const ID_RULES: Readonly<Record<NepalIdKind, IdRule>> = {
  pan: {
    normalize: (text) => digitsOnly(text).slice(0, 9),
    valid: (value) => /^\d{9}$/.test(value),
    format: (value) => value,
    maxLength: 9,
    inputMode: "numeric",
  },
  vat: {
    normalize: (text) => digitsOnly(text).slice(0, 9),
    valid: (value) => /^\d{9}$/.test(value),
    format: (value) => value,
    maxLength: 9,
    inputMode: "numeric",
  },
  citizenship: {
    normalize: (text) =>
      toAsciiDigits(text)
        .replace(/[^\d/-]/g, "")
        .replace(/([/-])[/-]+/g, "$1")
        .replace(/^[/-]+/, "")
        .slice(0, 20),
    valid: (value) => /^\d+([/-]\d+)*$/.test(value) && value.replace(/\D/g, "").length >= 3,
    format: (value) => value,
    maxLength: 20,
    inputMode: "text",
  },
  nid: {
    normalize: (text) => digitsOnly(text).slice(0, 10),
    valid: (value) => /^\d{10}$/.test(value),
    format: grouped([3, 3, 3, 1]),
    maxLength: 10,
    inputMode: "numeric",
  },
  passport: {
    normalize: (text) =>
      toAsciiDigits(text)
        .toUpperCase()
        .replace(/[^A-Z0-9]/g, "")
        .slice(0, 10),
    valid: (value) => /^[A-Z]{1,2}\d{6,8}$/.test(value),
    format: (value) => value,
    maxLength: 10,
    inputMode: "text",
  },
}

export interface IdCheck {
  /** The cleaned value to store and send: `"123456789"`, `"PA1234567"`. */
  value: string
  /** The value as shown: `"123-456-789-0"` for an NID. */
  formatted: string
  valid: boolean
}

/** Cleans, formats and checks an ID number of `kind`. Pass `rule` to use your own rules. */
export function checkId(kind: NepalIdKind, text: string, rule: IdRule = ID_RULES[kind]): IdCheck {
  const value = rule.normalize(text)
  return { value, formatted: rule.format(value), valid: rule.valid(value) }
}
