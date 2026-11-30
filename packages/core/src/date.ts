import { adToBs, type BsDate, bsToAd } from "nepali-day-picker"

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
