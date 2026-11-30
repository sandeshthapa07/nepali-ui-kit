"use client"

import {
  adToBs,
  BS_MONTHS,
  BS_RANGE,
  type BsMonth,
  formatDigits,
  formatFiscalYear,
  getFiscalYear,
  type Lang,
  parseBsMonthKey,
  toBsMonthKey,
} from "@nepali-ui/core"
import {
  type PartProps,
  type PrimitiveHandle,
  usePart,
  usePrimitive,
} from "@ui-sdk/react/primitive"
import * as React from "react"
import { Part, useControllable } from "../internal"
import { useNepaliUI } from "../provider"
import { type PeriodGridOptions, type PeriodOption, periodGrid } from "./primitive"

type Handle = PrimitiveHandle<typeof periodGrid>
type OptionState = {
  option: PeriodOption | undefined
  selected: boolean
  disabled: boolean
  current: boolean
}

const GridContext = React.createContext<{
  handle: Handle
  options: readonly PeriodOption[]
} | null>(null)

export type PeriodGridProps = PeriodGridOptions &
  Omit<
    PartProps<"div", { value: string | null; disabled: boolean }>,
    "defaultValue" | "onChange"
  > & {
    /** Renders each option; default `<PeriodGridOption value={option.value} />`. */
    renderOption?: (option: PeriodOption) => React.ReactNode
  }

/**
 * A grid of periods to pick one from. The pickers below are built on it; use it directly for your
 * own periods, like quarters or trimesters.
 */
export function PeriodGrid({
  value,
  defaultValue,
  onValueChange,
  options = [],
  columns,
  disabled,
  readOnly,
  renderOption,
  children,
  ...props
}: PeriodGridProps) {
  const handle = usePrimitive(periodGrid, {
    value,
    defaultValue,
    onValueChange,
    options,
    columns,
    disabled,
    readOnly,
  })
  const content =
    children ??
    options.map((option) => (
      <React.Fragment key={option.value}>
        {renderOption ? renderOption(option) : <PeriodGridOption value={option.value} />}
      </React.Fragment>
    ))
  return (
    <GridContext.Provider value={{ handle, options }}>
      {usePart(handle, "root", {}, { ...props, children: content }, "div")}
    </GridContext.Provider>
  )
}

const optionLabel = (state: OptionState) => state.option?.label ?? ""

/** One period. Shows its label unless it has children. */
export function PeriodGridOption({
  value,
  children = optionLabel,
  ...props
}: Omit<PartProps<"button", OptionState>, "value"> & { value: string }) {
  const grid = React.useContext(GridContext)
  if (!grid) throw new Error("PeriodGridOption must be used inside <PeriodGrid>.")
  return usePart(grid.handle, "option", { value }, { type: "button", ...props, children }, "button")
}

// Paged pickers: a heading with Previous and Next above a PeriodGrid.

type PickerContextValue = {
  heading: string
  options: PeriodOption[]
  value: string | null
  pick: (key: string | null) => void
  previous: (() => void) | null
  next: (() => void) | null
  labels: { previous: string; next: string; grid: string }
  disabled: boolean
}

const PickerContext = React.createContext<PickerContextValue | null>(null)

function usePicker(part: string): PickerContextValue {
  const context = React.useContext(PickerContext)
  if (!context) throw new Error(`${part} must be used inside a month, year or fiscal year picker.`)
  return context
}

function PickerRoot({
  context,
  slot,
  name,
  props,
}: {
  context: PickerContextValue
  slot: string
  name: string | undefined
  props: Omit<PartProps<"div", { value: string | null }>, "onChange">
}) {
  const { children, ...rest } = props
  const content =
    children === undefined ? (
      <>
        <div data-slot="period-picker-header">
          <PeriodPickerPrevious />
          <PeriodPickerHeading />
          <PeriodPickerNext />
        </div>
        <PeriodPickerGrid />
      </>
    ) : (
      children
    )
  return (
    <PickerContext.Provider value={context}>
      {Part({
        tag: "div",
        slot,
        state: { value: context.value },
        attrs: { "data-period-picker": "" },
        props: {
          ...rest,
          children: (
            <>
              {typeof content === "function" ? content({ value: context.value }) : content}
              {name ? <input type="hidden" name={name} value={context.value ?? ""} /> : null}
            </>
          ),
        },
      })}
    </PickerContext.Provider>
  )
}

/** The page shown: a year, or a span of years. */
export function PeriodPickerHeading({ children, ...props }: PartProps<"h2", { label: string }>) {
  const picker = usePicker("PeriodPickerHeading")
  return Part({
    tag: "h2",
    slot: "period-picker-heading",
    state: { label: picker.heading },
    attrs: { "aria-live": "polite" },
    props: { ...props, children: children ?? picker.heading },
  })
}

function Step({
  direction,
  props,
}: {
  direction: "previous" | "next"
  props: PartProps<"button", { disabled: boolean }>
}) {
  const picker = usePicker(direction === "previous" ? "PeriodPickerPrevious" : "PeriodPickerNext")
  const action = picker[direction]
  const { onClick, children, ...rest } = props
  return Part({
    tag: "button",
    slot: `period-picker-${direction}`,
    state: { disabled: !action },
    attrs: {
      type: "button",
      "aria-label": picker.labels[direction],
      "aria-disabled": action ? undefined : "true",
      "data-disabled": action ? undefined : "",
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        if (!event.defaultPrevented) action?.()
      },
    },
    props: { ...rest, children: children ?? (direction === "previous" ? "‹" : "›") },
  })
}

/** Shows the page before. */
export function PeriodPickerPrevious(props: PartProps<"button", { disabled: boolean }>) {
  return Step({ direction: "previous", props })
}

/** Shows the page after. */
export function PeriodPickerNext(props: PartProps<"button", { disabled: boolean }>) {
  return Step({ direction: "next", props })
}

/** The page's options, a `PeriodGrid`. Takes its props, like `renderOption` and `className`. */
export function PeriodPickerGrid(
  props: Omit<PeriodGridProps, "value" | "defaultValue" | "onValueChange" | "options">,
) {
  const picker = usePicker("PeriodPickerGrid")
  return (
    <PeriodGrid
      aria-label={picker.labels.grid}
      disabled={picker.disabled}
      {...props}
      options={picker.options}
      value={picker.value}
      onValueChange={(key) => picker.pick(key)}
    />
  )
}

const STEP_LABELS: Record<Lang, Record<"month" | "page", { previous: string; next: string }>> = {
  ne: {
    month: { previous: "अघिल्लो वर्ष", next: "अर्को वर्ष" },
    page: { previous: "अघिल्ला वर्षहरू", next: "अर्का वर्षहरू" },
  },
  en: {
    month: { previous: "Previous year", next: "Next year" },
    page: { previous: "Earlier years", next: "Later years" },
  },
}

const FIRST_YEAR = BS_RANGE.start.year
const LAST_YEAR = BS_RANGE.end.year

function bsToday(today: Date | undefined): BsMonth | null {
  try {
    const bs = adToBs(today ?? new Date())
    return { year: bs.year, month: bs.month }
  } catch {
    return null
  }
}

type BasePickerProps = {
  lang?: Lang
  digits?: Lang
  /** The day that counts as today, for `data-current`. Default: now. */
  today?: Date
  /** Submits the value under this name, through a hidden input. */
  name?: string
  disabled?: boolean
} & Omit<PartProps<"div", { value: string | null }>, "defaultValue" | "onChange">

// Month picker

export type BsMonthPickerProps = BasePickerProps & {
  /** The picked BS month. Pass it to control the picker. */
  value?: BsMonth | null
  defaultValue?: BsMonth | null
  onValueChange?: (value: BsMonth | null) => void
  min?: BsMonth
  max?: BsMonth
  /** The year shown first. Default: the value's year, else this year. */
  defaultYear?: number
}

/**
 * Picks a BS month, a year at a time: Baisakh to Chaitra in a grid, with Previous and Next years.
 * Submits `"YYYY-MM"` under `name`.
 */
export function BsMonthPicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  defaultYear,
  lang: langProp,
  digits: digitsProp,
  today,
  name,
  disabled = false,
  ...props
}: BsMonthPickerProps) {
  const settings = useNepaliUI()
  const lang = langProp ?? settings.lang
  const digits = digitsProp ?? langProp ?? settings.digits
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange)
  const now = bsToday(today)
  const [year, setYear] = React.useState(defaultYear ?? value?.year ?? now?.year ?? LAST_YEAR)
  const first = Math.max(FIRST_YEAR, min?.year ?? FIRST_YEAR)
  const last = Math.min(LAST_YEAR, max?.year ?? LAST_YEAR)
  const index = (m: BsMonth) => m.year * 12 + m.month
  const options: PeriodOption[] = BS_MONTHS[lang].long.map((label, i) => {
    const month = { year, month: i + 1 }
    return {
      value: toBsMonthKey(month),
      label,
      name: `${label} ${formatDigits(year, digits)}`,
      disabled: (!!min && index(month) < index(min)) || (!!max && index(month) > index(max)),
      current: !!now && now.year === year && now.month === i + 1,
    }
  })
  return PickerRoot({
    slot: "bs-month-picker",
    name,
    props,
    context: {
      heading: formatDigits(year, digits),
      options,
      value: value ? toBsMonthKey(value) : null,
      pick: (key) => setValue(key ? parseBsMonthKey(key) : null),
      previous: year > first ? () => setYear(year - 1) : null,
      next: year < last ? () => setYear(year + 1) : null,
      labels: { ...STEP_LABELS[lang].month, grid: lang === "ne" ? "महिना" : "Months" },
      disabled,
    },
  })
}

/** The first year of the page holding `year`. The last page ends on `lastYear`, so every page is full. */
function pageStart(year: number, size: number, lastYear: number): number {
  const aligned = FIRST_YEAR + Math.floor((year - FIRST_YEAR) / size) * size
  return Math.max(FIRST_YEAR, Math.min(aligned, lastYear - size + 1))
}

// Year picker

export type BsYearPickerProps = BasePickerProps & {
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  /** Years per page. Default `12`. */
  pageSize?: number
}

/** Picks a BS year from pages of twelve. Submits `"YYYY"` under `name`. */
export function BsYearPicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  pageSize = 12,
  lang: langProp,
  digits: digitsProp,
  today,
  name,
  disabled = false,
  ...props
}: BsYearPickerProps) {
  const settings = useNepaliUI()
  const lang = langProp ?? settings.lang
  const digits = digitsProp ?? langProp ?? settings.digits
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange)
  const now = bsToday(today)
  const first = Math.max(FIRST_YEAR, min ?? FIRST_YEAR)
  const last = Math.min(LAST_YEAR, max ?? LAST_YEAR)
  const [start, setStart] = React.useState(
    pageStart(value ?? now?.year ?? last, pageSize, LAST_YEAR),
  )
  const years = Array.from({ length: pageSize }, (_, i) => start + i).filter((y) => y <= LAST_YEAR)
  return PickerRoot({
    slot: "bs-year-picker",
    name,
    props,
    context: {
      heading: `${formatDigits(years[0] ?? start, digits)} – ${formatDigits(years.at(-1) ?? start, digits)}`,
      options: years.map((year) => ({
        value: String(year),
        label: formatDigits(year, digits),
        disabled: year < first || year > last,
        current: now?.year === year,
      })),
      value: value === null ? null : String(value),
      pick: (key) => setValue(key ? Number(key) : null),
      previous: start > first ? () => setStart(Math.max(FIRST_YEAR, start - pageSize)) : null,
      next:
        start + pageSize <= last
          ? () => setStart(pageStart(start + pageSize, pageSize, LAST_YEAR))
          : null,
      labels: { ...STEP_LABELS[lang].page, grid: lang === "ne" ? "वर्ष" : "Years" },
      disabled,
    },
  })
}

// Fiscal year picker

export type FiscalYearPickerProps = BasePickerProps & {
  /** The fiscal year, named by the BS year it starts in: `2082` is FY 2082/83. */
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  pageSize?: number
  /** How each year is written. Default `"short"` (२०८२/८३). */
  style?: "short" | "padded" | "full"
  /** Adds आ.व. or FY before each year. Default `false`. */
  showPrefix?: boolean
  /** BS month a fiscal year starts in. Default 4, Shrawan. */
  startMonth?: number
}

/**
 * Picks a Nepali fiscal year (Shrawan to Asar), such as आ.व. २०८२/८३, from pages of twelve.
 * Submits the starting BS year under `name`.
 */
export function FiscalYearPicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  min,
  max,
  pageSize = 12,
  style = "short",
  showPrefix = false,
  startMonth,
  lang: langProp,
  digits: digitsProp,
  today,
  name,
  disabled = false,
  ...props
}: FiscalYearPickerProps) {
  const settings = useNepaliUI()
  const lang = langProp ?? settings.lang
  const digits = digitsProp ?? langProp ?? settings.digits
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange)
  let current: number | null = null
  try {
    current = getFiscalYear(today ?? new Date(), startMonth ? { startMonth } : {})
  } catch {
    current = null
  }
  // A fiscal year runs into the next BS year, so the last one starts a year before the data ends.
  const lastFy = LAST_YEAR - 1
  const first = Math.max(FIRST_YEAR, min ?? FIRST_YEAR)
  const last = Math.min(lastFy, max ?? lastFy)
  const [start, setStart] = React.useState(pageStart(value ?? current ?? last, pageSize, lastFy))
  const years = Array.from({ length: pageSize }, (_, i) => start + i).filter((y) => y <= lastFy)
  const write = (fy: number) => formatFiscalYear(fy, { lang, digits, style, prefix: showPrefix })
  return PickerRoot({
    slot: "fiscal-year-picker",
    name,
    props,
    context: {
      heading: `${write(years[0] ?? start)} – ${write(years.at(-1) ?? start)}`,
      options: years.map((fy) => ({
        value: String(fy),
        label: write(fy),
        name: formatFiscalYear(fy, { lang, digits, style: "full", prefix: true }),
        disabled: fy < first || fy > last,
        current: current === fy,
      })),
      value: value === null ? null : String(value),
      pick: (key) => setValue(key ? Number(key) : null),
      previous: start > first ? () => setStart(Math.max(FIRST_YEAR, start - pageSize)) : null,
      next:
        start + pageSize <= last
          ? () => setStart(pageStart(start + pageSize, pageSize, lastFy))
          : null,
      labels: { ...STEP_LABELS[lang].page, grid: lang === "ne" ? "आर्थिक वर्ष" : "Fiscal years" },
      disabled,
    },
  })
}
