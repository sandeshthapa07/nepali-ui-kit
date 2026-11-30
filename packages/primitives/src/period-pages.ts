import {
  adToBs,
  BS_MONTHS,
  BS_RANGE,
  type BsMonth,
  formatDigits,
  type Lang,
  toBsMonthKey,
} from "@nepali-ui/core"
import type { PeriodOption } from "./period-grid"

/** One page of a paged period picker, worked out without a framework. */
export interface PeriodPage {
  heading: string
  options: PeriodOption[]
  /** The page before and after, or `null` at an end. */
  previous: number | null
  next: number | null
  labels: { previous: string; next: string; grid: string }
}

const MONTH_LABELS: Record<Lang, PeriodPage["labels"]> = {
  ne: { previous: "अघिल्लो वर्ष", next: "अर्को वर्ष", grid: "महिना" },
  en: { previous: "Previous year", next: "Next year", grid: "Months" },
}

/** The BS month holding `today`, or `null` outside the supported range. */
export function bsMonthOfToday(today: Date = new Date()): BsMonth | null {
  try {
    const bs = adToBs(today)
    return { year: bs.year, month: bs.month }
  } catch {
    return null
  }
}

export interface MonthPageOptions {
  lang?: Lang
  digits?: Lang
  min?: BsMonth
  max?: BsMonth
  today?: Date
}

/**
 * A year of BS months for a month picker: Baisakh to Chaitra as options keyed `"YYYY-MM"`, with
 * the months outside `min`/`max` disabled and this month marked current.
 */
export function monthPickerPage(year: number, options: MonthPageOptions = {}): PeriodPage {
  const { lang = "ne", digits = lang, min, max } = options
  const now = bsMonthOfToday(options.today)
  const first = Math.max(BS_RANGE.start.year, min?.year ?? BS_RANGE.start.year)
  const last = Math.min(BS_RANGE.end.year, max?.year ?? BS_RANGE.end.year)
  const index = (m: BsMonth) => m.year * 12 + m.month
  return {
    heading: formatDigits(year, digits),
    options: BS_MONTHS[lang].long.map((label, i) => {
      const month = { year, month: i + 1 }
      return {
        value: toBsMonthKey(month),
        label,
        name: `${label} ${formatDigits(year, digits)}`,
        disabled: (!!min && index(month) < index(min)) || (!!max && index(month) > index(max)),
        current: !!now && now.year === year && now.month === i + 1,
      }
    }),
    previous: year > first ? year - 1 : null,
    next: year < last ? year + 1 : null,
    labels: MONTH_LABELS[lang],
  }
}

/** The year a month picker opens on: the value's, else this year's, else the last supported. */
export function initialPickerYear(value: BsMonth | null | undefined, today?: Date): number {
  return value?.year ?? bsMonthOfToday(today)?.year ?? BS_RANGE.end.year
}
