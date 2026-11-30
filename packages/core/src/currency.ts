import { formatDigits, type Lang, toAsciiDigits } from "./digits"

/** How the integer part is grouped: 1,00,00,000 (`lakh`) or 10,000,000 (`international`). */
export type Grouping = "lakh" | "international"

/** Groups a string of ASCII digits with commas. */
export function groupDigits(digits: string, grouping: Grouping = "lakh"): string {
  if (grouping === "international") {
    return digits.replace(/\B(?=(\d{3})+(?!\d))/g, ",")
  }
  if (digits.length <= 3) return digits
  const last3 = digits.slice(-3)
  const rest = digits.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ",")
  return `${rest},${last3}`
}

export interface FormatNprOptions {
  /** Default `"lakh"`. */
  grouping?: Grouping
  /** Digits after the point. Default `2`. */
  decimals?: number
  /** Drop `.00` when the amount is whole. Default `false`. */
  trimZeroDecimals?: boolean
  /** Script of the digits. Default `"en"`. */
  digits?: Lang
  /** Written before the amount, followed by a space unless empty, such as `"रु"`, `"Rs."` or `"NPR"`. Default `""`. */
  symbol?: string
}

/**
 * Formats an amount of Nepali rupees: `formatNpr(150000)` gives `"1,50,000.00"`, and
 * `formatNpr(150000, { symbol: "रु", digits: "ne", trimZeroDecimals: true })` gives `"रु १,५०,०००"`.
 */
export function formatNpr(amount: number, options: FormatNprOptions = {}): string {
  const {
    grouping = "lakh",
    decimals = 2,
    trimZeroDecimals = false,
    digits = "en",
    symbol = "",
  } = options
  if (!Number.isFinite(amount)) return ""
  const fixed = Math.abs(amount).toFixed(decimals)
  const [whole = "0", fraction] = fixed.split(".")
  const showFraction = fraction !== undefined && !(trimZeroDecimals && /^0+$/.test(fraction))
  const body = groupDigits(whole, grouping) + (showFraction ? `.${fraction}` : "")
  const sign = amount < 0 && Number(fixed) !== 0 ? "-" : ""
  const text = `${sign}${symbol ? `${symbol} ` : ""}${body}`
  return formatDigits(text, digits)
}

/**
 * Reads an amount someone typed: Nepali or ASCII digits, commas in any grouping, and a leading
 * `रु`, `Rs.`, `NPR` or `रू`. Returns `null` for text that is not a number.
 */
export function parseAmount(text: string): number | null {
  const cleaned = toAsciiDigits(text)
    .replace(/^\s*(रु\.?|रू\.?|Rs\.?|NPR)\s*/i, "")
    .replace(/[,\s]/g, "")
  if (!/^-?(\d+\.?\d*|\.\d+)$/.test(cleaned)) return null
  const value = Number(cleaned)
  return Number.isFinite(value) ? value : null
}
