import {
  adToBs,
  BS_MONTHS,
  BS_RANGE,
  type BsMonth,
  formatDigits,
  formatFiscalYear,
  getFiscalYear,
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

const FIRST_YEAR = BS_RANGE.start.year
const LAST_YEAR = BS_RANGE.end.year
/** A fiscal year runs into the next BS year, so the last one starts a year before the data ends. */
const LAST_FISCAL_YEAR = LAST_YEAR - 1

const PAGE_LABELS: Record<Lang, { previous: string; next: string }> = {
  ne: { previous: "अघिल्ला वर्षहरू", next: "अर्का वर्षहरू" },
  en: { previous: "Earlier years", next: "Later years" },
}

/** The first year of the page holding `year`. The last page ends on `lastYear`, so every page is full. */
export function yearPageStart(year: number, size: number, lastYear: number = LAST_YEAR): number {
  const aligned = FIRST_YEAR + Math.floor((year - FIRST_YEAR) / size) * size
  return Math.max(FIRST_YEAR, Math.min(aligned, lastYear - size + 1))
}

export interface YearPageOptions {
  lang?: Lang
  digits?: Lang
  min?: number
  max?: number
  today?: Date
  /** Years per page. Default `12`. */
  pageSize?: number
}

function pagedYears(
  start: number,
  size: number,
  lastYear: number,
  min: number | undefined,
  max: number | undefined,
) {
  const first = Math.max(FIRST_YEAR, min ?? FIRST_YEAR)
  const last = Math.min(lastYear, max ?? lastYear)
  const years = Array.from({ length: size }, (_, i) => start + i).filter((y) => y <= lastYear)
  return {
    years,
    first,
    last,
    previous: start > first ? Math.max(FIRST_YEAR, start - size) : null,
    next: start + size <= last ? yearPageStart(start + size, size, lastYear) : null,
  }
}

/** The page of a year picker that starts at `start`, from `yearPageStart`. */
export function yearPickerPage(start: number, options: YearPageOptions = {}): PeriodPage {
  const { lang = "ne", digits = lang, min, max, pageSize = 12 } = options
  const now = bsMonthOfToday(options.today)
  const page = pagedYears(start, pageSize, LAST_YEAR, min, max)
  return {
    heading: `${formatDigits(page.years[0] ?? start, digits)} – ${formatDigits(page.years.at(-1) ?? start, digits)}`,
    options: page.years.map((year) => ({
      value: String(year),
      label: formatDigits(year, digits),
      disabled: year < page.first || year > page.last,
      current: now?.year === year,
    })),
    previous: page.previous,
    next: page.next,
    labels: { ...PAGE_LABELS[lang], grid: lang === "ne" ? "वर्ष" : "Years" },
  }
}

/** Where a year picker opens: the page holding the value, else this year, else the last. */
export function initialYearPageStart(
  value: number | null | undefined,
  options: YearPageOptions = {},
): number {
  const size = options.pageSize ?? 12
  const last = Math.min(LAST_YEAR, options.max ?? LAST_YEAR)
  return yearPageStart(value ?? bsMonthOfToday(options.today)?.year ?? last, size, LAST_YEAR)
}

export interface FiscalYearPageOptions extends YearPageOptions {
  /** How each year is written. Default `"short"` (२०८२/८३). */
  style?: "short" | "padded" | "full"
  /** Adds आ.व. or FY before each year. Default `false`. */
  showPrefix?: boolean
  /** BS month a fiscal year starts in. Default 4, Shrawan. */
  startMonth?: number
}

/** The fiscal year holding `today`, or `null` outside the supported range. */
export function currentFiscalYear(today: Date = new Date(), startMonth?: number): number | null {
  try {
    return getFiscalYear(today, startMonth ? { startMonth } : {})
  } catch {
    return null
  }
}

/** The page of a fiscal year picker that starts at `start`. Values are the starting BS year. */
export function fiscalYearPickerPage(
  start: number,
  options: FiscalYearPageOptions = {},
): PeriodPage {
  const {
    lang = "ne",
    digits = lang,
    min,
    max,
    pageSize = 12,
    style = "short",
    showPrefix = false,
  } = options
  const current = currentFiscalYear(options.today, options.startMonth)
  const page = pagedYears(start, pageSize, LAST_FISCAL_YEAR, min, max)
  const write = (fy: number) => formatFiscalYear(fy, { lang, digits, style, prefix: showPrefix })
  return {
    heading: `${write(page.years[0] ?? start)} – ${write(page.years.at(-1) ?? start)}`,
    options: page.years.map((fy) => ({
      value: String(fy),
      label: write(fy),
      name: formatFiscalYear(fy, { lang, digits, style: "full", prefix: true }),
      disabled: fy < page.first || fy > page.last,
      current: current === fy,
    })),
    previous: page.previous,
    next: page.next,
    labels: { ...PAGE_LABELS[lang], grid: lang === "ne" ? "आर्थिक वर्ष" : "Fiscal years" },
  }
}

/** Where a fiscal year picker opens: the value's page, else the current fiscal year's, else the last. */
export function initialFiscalPageStart(
  value: number | null | undefined,
  options: FiscalYearPageOptions = {},
): number {
  const size = options.pageSize ?? 12
  const last = Math.min(LAST_FISCAL_YEAR, options.max ?? LAST_FISCAL_YEAR)
  return yearPageStart(
    value ?? currentFiscalYear(options.today, options.startMonth) ?? last,
    size,
    LAST_FISCAL_YEAR,
  )
}
