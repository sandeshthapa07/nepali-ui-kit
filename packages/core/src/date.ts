import { adToBs, type BsDate, bsToAd, parseBs } from "nepali-day-picker"
import { formatDigits, hasNepaliDigits, type Lang, toAsciiDigits } from "./digits"

/** A Date's local calendar day as `"YYYY-MM-DD"`, the key the calendar uses for each day. */
export function toIsoDate(date: Date): string {
  const y = String(date.getFullYear()).padStart(4, "0")
  const m = String(date.getMonth() + 1).padStart(2, "0")
  const d = String(date.getDate()).padStart(2, "0")
  return `${y}-${m}-${d}`
}

/** `"YYYY-MM-DD"` as a local-midnight Date, or `null` for anything else. */
export function fromIsoDate(iso: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso)
  if (!match) return null
  const date = new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return toIsoDate(date) === iso ? date : null
}

/** A BS month as `{ year, month }`, month 1–12. */
export type BsMonth = Pick<BsDate, "year" | "month">

/** A BS month as `"YYYY-MM"`, such as `"2083-08"` for Mangsir 2083. */
export function toBsMonthKey(month: BsMonth): string {
  return `${month.year}-${String(month.month).padStart(2, "0")}`
}

/** `"YYYY-MM"` as a BS month, or `null` when it isn't one. */
export function parseBsMonthKey(key: string): BsMonth | null {
  const match = /^(\d{4})-(\d{2})$/.exec(key)
  if (!match) return null
  const month = { year: Number(match[1]), month: Number(match[2]) }
  return month.month >= 1 && month.month <= 12 ? month : null
}

/** The BS month a Date falls in. */
export function bsMonthOf(date: Date): BsMonth {
  const { year, month } = adToBs(date)
  return { year, month }
}

/** Moves a BS month by `count` months, across years. */
export function addBsMonths(month: BsMonth, count: number): BsMonth {
  const index = month.year * 12 + (month.month - 1) + count
  return { year: Math.floor(index / 12), month: (index % 12) + 1 }
}

/** Adds days to a Date's calendar day, returning local midnight. */
export function addDays(date: Date, days: number): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days)
}

/** The first day of a BS month, as a local-midnight Date. */
export function startOfBsMonth(month: BsMonth): Date {
  return bsToAd(month.year, month.month, 1)
}

/**
 * Formats BS date digits as they are typed: `"20820112"` → `"2082-01-12"`. Keeps the script of
 * the digits typed (Nepali stays Nepali) unless `digits` says otherwise.
 */
export function maskBsDate(text: string, digits?: Lang): string {
  const script: Lang = digits ?? (hasNepaliDigits(text) ? "ne" : "en")
  const raw = toAsciiDigits(text).replace(/\D/g, "").slice(0, 8)
  const parts = [raw.slice(0, 4), raw.slice(4, 6), raw.slice(6, 8)].filter(Boolean)
  // A separator the person typed right after a complete part stays, so "2082-" doesn't lose its dash.
  const trailing = /[-/.\s]$/.test(text) && (raw.length === 4 || raw.length === 6) ? "-" : ""
  return formatDigits(parts.join("-") + trailing, script)
}

/** BS date patterns `parseBsInput` tries, in order. */
export const BS_INPUT_PATTERNS = [
  "YYYY-MM-DD",
  "YYYY/MM/DD",
  "YYYY.MM.DD",
  "DD/MM/YYYY",
  "DD-MM-YYYY",
  "D MMMM YYYY",
  "D MMM YYYY",
] as const

/** Reads a BS date someone typed, in any of `BS_INPUT_PATTERNS` and either script. `null` if it isn't one. */
export function parseBsInput(
  text: string,
  patterns: readonly string[] = BS_INPUT_PATTERNS,
): Date | null {
  const trimmed = text.trim()
  if (!trimmed) return null
  return parseBs(trimmed, [...patterns] as Parameters<typeof parseBs>[1])
}
