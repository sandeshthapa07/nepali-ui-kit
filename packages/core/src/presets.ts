import {
  bsToAd,
  type FiscalOptions,
  getBsMonthLength,
  getFiscalPeriodRange,
  getFiscalYear,
} from "nepali-day-picker"
import { addBsMonths, addDays, bsMonthOf } from "./date"
import type { Lang } from "./digits"

/** A range of days, both ends included, as local-midnight Dates. */
export interface DateRange {
  from: Date
  to: Date
}

export interface RangePreset {
  id: string
  label: string
  range: DateRange
}

export type RangePresetId =
  | "today"
  | "last-7-days"
  | "last-30-days"
  | "this-month"
  | "last-month"
  | "this-fiscal-year"
  | "last-fiscal-year"

const LABELS: Record<RangePresetId, Record<Lang, string>> = {
  today: { ne: "आज", en: "Today" },
  "last-7-days": { ne: "पछिल्लो ७ दिन", en: "Last 7 days" },
  "last-30-days": { ne: "पछिल्लो ३० दिन", en: "Last 30 days" },
  "this-month": { ne: "यो महिना", en: "This month" },
  "last-month": { ne: "गत महिना", en: "Last month" },
  "this-fiscal-year": { ne: "यो आर्थिक वर्ष", en: "This fiscal year" },
  "last-fiscal-year": { ne: "गत आर्थिक वर्ष", en: "Last fiscal year" },
}

function startOfDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate())
}

function bsMonthRange(year: number, month: number): DateRange {
  return { from: bsToAd(year, month, 1), to: bsToAd(year, month, getBsMonthLength(year, month)) }
}

/** The range a preset covers on `today`. BS months and Nepal's fiscal year, not Gregorian ones. */
export function rangeForPreset(
  id: RangePresetId,
  today: Date = new Date(),
  fiscal: FiscalOptions = {},
): DateRange {
  const day = startOfDay(today)
  switch (id) {
    case "today":
      return { from: day, to: day }
    case "last-7-days":
      return { from: addDays(day, -6), to: day }
    case "last-30-days":
      return { from: addDays(day, -29), to: day }
    case "this-month": {
      const month = bsMonthOf(day)
      return bsMonthRange(month.year, month.month)
    }
    case "last-month": {
      const month = addBsMonths(bsMonthOf(day), -1)
      return bsMonthRange(month.year, month.month)
    }
    case "this-fiscal-year": {
      const { start, end } = getFiscalPeriodRange(getFiscalYear(day, fiscal), "year", 1, fiscal)
      return { from: start, to: end }
    }
    case "last-fiscal-year": {
      const { start, end } = getFiscalPeriodRange(getFiscalYear(day, fiscal) - 1, "year", 1, fiscal)
      return { from: start, to: end }
    }
  }
}

export const DEFAULT_RANGE_PRESETS: readonly RangePresetId[] = [
  "today",
  "last-7-days",
  "last-30-days",
  "this-month",
  "last-month",
  "this-fiscal-year",
  "last-fiscal-year",
]

/** Ready-made presets with labels in `lang`. Presets outside the supported BS range are left out. */
export function getRangePresets(
  options: {
    ids?: readonly RangePresetId[]
    lang?: Lang
    today?: Date
    fiscal?: FiscalOptions
  } = {},
): RangePreset[] {
  const { ids = DEFAULT_RANGE_PRESETS, lang = "ne", today = new Date(), fiscal } = options
  const presets: RangePreset[] = []
  for (const id of ids) {
    try {
      presets.push({ id, label: LABELS[id][lang], range: rangeForPreset(id, today, fiscal) })
    } catch {
      // Outside the BS range nepali-day-picker supports: skip it.
    }
  }
  return presets
}
