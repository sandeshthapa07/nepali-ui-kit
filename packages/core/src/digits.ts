import { toAsciiDigits, toNepaliDigits } from "nepali-day-picker"

/** A script for names and digits: Nepali (Devanagari) or English (ASCII). */
export type Lang = "ne" | "en"

/** Writes the digits of `value` in `digits`; everything else is left alone. */
export function formatDigits(value: string | number, digits: Lang): string {
  const text = String(value)
  return digits === "ne" ? toNepaliDigits(text) : toAsciiDigits(text)
}

/** True when the text holds at least one Devanagari digit (०–९). */
export function hasNepaliDigits(text: string): boolean {
  return /[०-९]/.test(text)
}

export { toAsciiDigits, toNepaliDigits }
