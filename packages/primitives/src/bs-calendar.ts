import {
  addBsMonths,
  addDays,
  adToBs,
  BS_MONTHS,
  BS_RANGE,
  type BsGridDay,
  type BsMonth,
  type BsMonthGrid,
  bsMonthOf,
  bsToAd,
  formatAd,
  formatBs,
  formatDigits,
  fromIsoDate,
  getBsMonthGrid,
  getBsMonthLength,
  type Lang,
  parseBsMonthKey,
  toBsMonthKey,
  toIsoDate,
  WEEKDAYS,
} from "@nepali-ui/core"
import {
  type ChangeDetails,
  createChange,
  createRovingFocus,
  definePrimitive,
  selects,
} from "@ui-sdk/core"
import { type CalendarEvent, createEventLookup, type EventLookup } from "nepali-day-picker/holidays"

export type BsCalendarValueChangeReason = "item-press" | "imperative"

/** A range of days, both ends included. */
export type BsDateRange = { from: Date; to: Date }
export type BsCalendarMonthChangeReason =
  | "previous-press"
  | "next-press"
  | "list-navigation"
  | "item-press"
  | "select-change"
  | "imperative"

/** Screen-reader names for the calendar's buttons and selects. */
export interface BsCalendarLabels {
  previous: string
  next: string
  month: string
  year: string
}

export const BS_CALENDAR_LABELS: Readonly<Record<Lang, BsCalendarLabels>> = {
  ne: { previous: "अघिल्लो महिना", next: "अर्को महिना", month: "महिना", year: "वर्ष" },
  en: { previous: "Previous month", next: "Next month", month: "Month", year: "Year" },
}

export type BsCalendarOptions = {
  /** `"single"` (default) picks one day into `value`; `"range"` picks two ends into `range`. */
  mode?: "single" | "range"
  /** The selected day, a plain `Date`. `null` for none. Pass it to control the calendar. */
  value?: Date | null
  /** The selected day to start with, when uncontrolled. */
  defaultValue?: Date | null
  onValueChange?: (value: Date | null, details: ChangeDetails<BsCalendarValueChangeReason>) => void
  /** The BS month shown, `"YYYY-MM"` such as `"2083-08"`. Pass it to control paging. */
  month?: string
  /** The BS month to show first. Defaults to the selected day's month, else today's. */
  defaultMonth?: string
  onMonthChange?: (month: string, details: ChangeDetails<BsCalendarMonthChangeReason>) => void
  /** The picked range, in `mode="range"`. Pass it to control the calendar. */
  range?: BsDateRange | null
  defaultRange?: BsDateRange | null
  /** Runs once both ends are picked. */
  onRangeChange?: (
    range: BsDateRange | null,
    details: ChangeDetails<BsCalendarValueChangeReason>,
  ) => void
  /** Longest range in days, both ends counted. Days past it can't be the second end. */
  maxDays?: number
  /** Earliest day that can be picked. */
  min?: Date
  /** Latest day that can be picked. */
  max?: Date
  /** Days that can be focused but not picked, such as holidays for a delivery date. */
  isDateDisabled?: (date: Date) => boolean
  /** Holidays and events, in nepali-day-picker's `holidays.json` format. Pass `NEPAL_HOLIDAYS` for public holidays. */
  events?: readonly CalendarEvent[]
  /** Script of names. Default `"ne"`. */
  lang?: Lang
  /** Script of digits. Default: `lang`. */
  digits?: Lang
  /** First column, 0 = Sunday (default, as on Nepali calendars) … 6 = Saturday. */
  weekStartsOn?: number
  /** Weekday names in the header. Default `"short"`. */
  weekdayFormat?: "narrow" | "short" | "long"
  /** Always six weeks, so the height never changes. Default `false`. */
  fixedWeeks?: boolean
  /** The day to mark as today. Default: the current day on the device. */
  today?: Date
  disabled?: boolean
  readOnly?: boolean
  /** Pressing the selected day clears it. Default `false`. */
  deselectable?: boolean
  /** Overrides for the buttons' and selects' screen-reader names. */
  labels?: Partial<BsCalendarLabels>
}

type Settings = {
  mode: "single" | "range"
  maxDays: number | null
  min: string | null
  max: string | null
  isDateDisabled: ((date: Date) => boolean) | null
  lookup: EventLookup | null
  lang: Lang
  digits: Lang
  weekStartsOn: number
  weekdayFormat: "narrow" | "short" | "long"
  fixedWeeks: boolean
  today: Date | null
  disabled: boolean
  readOnly: boolean
  deselectable: boolean
  labels: BsCalendarLabels
}

export type BsCalendarState = Settings & {
  value: Date | null
  range: BsDateRange | null
  /** The first end of a range being picked, as AD `"YYYY-MM-DD"`. */
  anchor: string | null
  /** The day under the pointer or focus while a range is being picked. */
  hover: string | null
  month: string
  focused: string | null
}

/** One cell of the grid, keyed by its AD day `"YYYY-MM-DD"`. */
export type BsCalendarCell = BsGridDay & { key: string }

// One lookup per events array, so re-renders with the same array reuse it.
const lookups = new WeakMap<readonly CalendarEvent[], EventLookup>()
function lookupFor(events: readonly CalendarEvent[] | undefined): EventLookup | null {
  if (!events || events.length === 0) return null
  let lookup = lookups.get(events)
  if (!lookup) {
    lookup = createEventLookup(events)
    lookups.set(events, lookup)
  }
  return lookup
}

// State values that aren't primitives must keep their identity until they change, or every sync
// looks like a change to the parts. Labels are rebuilt from small inputs, so cache them by value.
const labelCache = new Map<string, BsCalendarLabels>()
function labelsFor(lang: Lang, overrides: Partial<BsCalendarLabels> | undefined): BsCalendarLabels {
  const key = `${lang}|${overrides ? JSON.stringify(overrides) : ""}`
  let labels = labelCache.get(key)
  if (!labels) {
    labels = { ...BS_CALENDAR_LABELS[lang], ...overrides }
    if (labelCache.size > 32) labelCache.clear()
    labelCache.set(key, labels)
  }
  return labels
}

function settings(options: BsCalendarOptions): Settings {
  const lang = options.lang ?? "ne"
  return {
    mode: options.mode ?? "single",
    maxDays: options.maxDays ?? null,
    min: options.min ? toIsoDate(options.min) : null,
    max: options.max ? toIsoDate(options.max) : null,
    isDateDisabled: options.isDateDisabled ?? null,
    lookup: lookupFor(options.events),
    lang,
    digits: options.digits ?? lang,
    weekStartsOn: options.weekStartsOn ?? 0,
    weekdayFormat: options.weekdayFormat ?? "short",
    fixedWeeks: options.fixedWeeks ?? false,
    today: options.today ?? null,
    disabled: options.disabled ?? false,
    readOnly: options.readOnly ?? false,
    deselectable: options.deselectable ?? false,
    labels: labelsFor(lang, options.labels),
  }
}

const FIRST = BS_RANGE.start
const LAST = BS_RANGE.end

function safeMonthOf(date: Date): BsMonth | null {
  try {
    return bsMonthOf(date)
  } catch {
    return null
  }
}

function clampMonth(month: BsMonth): BsMonth {
  const index = month.year * 12 + month.month
  if (index < FIRST.year * 12 + FIRST.month) return { year: FIRST.year, month: FIRST.month }
  if (index > LAST.year * 12 + LAST.month) return { year: LAST.year, month: LAST.month }
  return month
}

function initialMonth(options: BsCalendarOptions, value: Date | null): string {
  const given = parseBsMonthKey(options.month ?? options.defaultMonth ?? "")
  const month = given ??
    (value && safeMonthOf(value)) ??
    safeMonthOf(options.today ?? new Date()) ?? { year: LAST.year, month: LAST.month }
  return toBsMonthKey(clampMonth(month))
}

// Grids are computed once per month and settings, not once per day part.
type Grid = BsMonthGrid & { cells: Map<string, BsCalendarCell>; rows: BsCalendarCell[][] }
const NO_EVENTS = {}
const grids = new WeakMap<object, Map<string, Grid>>()

export function gridOf(state: BsCalendarState): Grid {
  const month = parseBsMonthKey(state.month) ?? { year: LAST.year, month: LAST.month }
  const today = state.today ?? undefined
  const key = `${state.month}|${state.weekStartsOn}|${state.fixedWeeks}|${today ? toIsoDate(today) : ""}`
  const owner = state.lookup ?? NO_EVENTS
  let cache = grids.get(owner)
  if (!cache) {
    cache = new Map()
    grids.set(owner, cache)
  }
  const cached = cache.get(key)
  if (cached) return cached
  const grid = getBsMonthGrid(month.year, month.month, {
    weekStartsOn: state.weekStartsOn,
    fixedWeeks: state.fixedWeeks,
    ...(state.lookup ? { events: state.lookup } : {}),
    ...(today ? { today } : {}),
  })
  const cells = new Map<string, BsCalendarCell>()
  const rows = grid.weeks.map((week) =>
    week.map((day) => {
      const cell = { ...day, key: toIsoDate(day.date) }
      cells.set(cell.key, cell)
      return cell
    }),
  )
  if (cache.size > 24) cache.clear()
  const result = { ...grid, cells, rows }
  cache.set(key, result)
  return result
}

function isOff(state: BsCalendarState): boolean {
  return state.disabled
}

function outOfBounds(state: BsCalendarState, iso: string): boolean {
  return (state.min !== null && iso < state.min) || (state.max !== null && iso > state.max)
}

function daysBetween(a: string, b: string): number {
  const from = fromIsoDate(a)
  const to = fromIsoDate(b)
  if (!from || !to) return 0
  return Math.round((to.getTime() - from.getTime()) / 86_400_000)
}

function blocked(state: BsCalendarState, iso: string): boolean {
  if (outOfBounds(state, iso)) return true
  if (state.anchor !== null && state.maxDays !== null) {
    if (Math.abs(daysBetween(state.anchor, iso)) + 1 > state.maxDays) return true
  }
  const cell = gridOf(state).cells.get(iso)
  if (cell && !cell.inRange) return true
  const date = fromIsoDate(iso)
  return !!(date && state.isDateDisabled?.(date))
}

function isOutside(state: BsCalendarState, iso: string): boolean {
  const cell = gridOf(state).cells.get(iso)
  return !cell || cell.outside
}

function valueKey(state: BsCalendarState): string | null {
  return state.value ? toIsoDate(state.value) : null
}

/** The range shown: the one being picked, else the picked one, as ordered AD keys. */
function shownRange(state: BsCalendarState): [string, string] | null {
  if (state.mode !== "range") return null
  if (state.anchor !== null) {
    const other = state.hover ?? state.anchor
    return state.anchor <= other ? [state.anchor, other] : [other, state.anchor]
  }
  if (!state.range) return null
  return [toIsoDate(state.range.from), toIsoDate(state.range.to)]
}

function isSelected(state: BsCalendarState, iso: string): boolean {
  const range = shownRange(state)
  if (state.mode === "range") return range !== null && iso >= range[0] && iso <= range[1]
  return valueKey(state) === iso
}

/** The day that takes the tab stop before focus has been in the grid. */
function preferredDay(state: BsCalendarState): string {
  const grid = gridOf(state)
  const selected = state.mode === "range" ? (shownRange(state)?.[0] ?? null) : valueKey(state)
  if (selected && grid.cells.get(selected)?.outside === false) return selected
  for (const row of grid.rows) {
    for (const cell of row) if (cell.today && !cell.outside) return cell.key
  }
  return toIsoDate(grid.start)
}

function stepTarget(
  state: BsCalendarState,
  direction: -1 | 1,
): { month: string; disabled: boolean } {
  const grid = gridOf(state)
  const target = direction < 0 ? grid.previous : grid.next
  if (!target) return { month: state.month, disabled: true }
  const key = toBsMonthKey(target)
  const disabled =
    isOff(state) ||
    (direction < 0 && state.min !== null && toIsoDate(grid.start) <= state.min) ||
    (direction > 0 && state.max !== null && toIsoDate(grid.end) >= state.max)
  return { month: key, disabled }
}

/** The day a key press moves to, in AD `"YYYY-MM-DD"`, or `undefined` for keys the grid doesn't use. */
function moveDay(
  event: KeyboardEvent,
  from: string,
  state: BsCalendarState,
  rtl: boolean,
): string | undefined {
  const date = fromIsoDate(from)
  if (!date) return undefined
  const sideways = rtl ? -1 : 1
  let to: Date | undefined
  switch (event.key) {
    case "ArrowLeft":
      to = addDays(date, -sideways)
      break
    case "ArrowRight":
      to = addDays(date, sideways)
      break
    case "ArrowUp":
      to = addDays(date, -7)
      break
    case "ArrowDown":
      to = addDays(date, 7)
      break
    case "Home":
      to = addDays(date, -((date.getDay() - state.weekStartsOn + 7) % 7))
      break
    case "End":
      to = addDays(date, 6 - ((date.getDay() - state.weekStartsOn + 7) % 7))
      break
    case "PageUp":
    case "PageDown": {
      // Same BS day of the month before or after (a year with Shift), clamped to that month's length.
      try {
        const bs = adToBs(date)
        const step = (event.key === "PageUp" ? -1 : 1) * (event.shiftKey ? 12 : 1)
        const month = addBsMonths(bs, step)
        const day = Math.min(bs.day, getBsMonthLength(month.year, month.month))
        to = bsToAd(month.year, month.month, day)
      } catch {
        return from
      }
      break
    }
    default:
      return undefined
  }
  let iso = toIsoDate(to)
  if (state.min !== null && iso < state.min) iso = state.min
  if (state.max !== null && iso > state.max) iso = state.max
  try {
    adToBs(fromIsoDate(iso) ?? to)
  } catch {
    return from
  }
  return iso
}

function names(state: BsCalendarState) {
  return WEEKDAYS[state.lang][state.weekdayFormat]
}

export function dayState(state: BsCalendarState, iso: string) {
  const range = shownRange(state)
  const cell = gridOf(state).cells.get(iso)
  const date = cell?.date ?? fromIsoDate(iso) ?? new Date(Number.NaN)
  const bs = cell?.bs ?? { year: 0, month: 0, day: 0 }
  return {
    date,
    iso,
    bs,
    ad: cell?.ad ?? { year: date.getFullYear(), month: date.getMonth() + 1, day: date.getDate() },
    /** The BS day of the month, in the calendar's digits. */
    label: formatDigits(bs.day, state.digits),
    /** The AD day of the month, in the calendar's digits, for a second line. */
    adLabel: formatDigits(date.getDate(), state.digits),
    selected: isSelected(state, iso),
    rangeStart: range !== null && range[0] === iso,
    rangeEnd: range !== null && range[1] === iso,
    inRange: range !== null && iso > range[0] && iso < range[1],
    /** The range is still being picked: the pointer or focus is on its other end. */
    preview: state.anchor !== null,
    today: !!cell?.today,
    outside: !cell || cell.outside,
    saturday: !!cell?.saturday,
    holiday: !!cell?.holiday,
    events: cell?.events ?? [],
    disabled: isOff(state) || blocked(state, iso),
  }
}

export type BsCalendarDayState = ReturnType<typeof dayState>

/** The AD months the BS month spans, like "Apr – May 2025" or "Dec 2025 – Jan 2026". */
function adHeadingLabel(state: BsCalendarState): string {
  const { start, end } = gridOf(state)
  const options = { lang: state.lang, digits: state.digits }
  if (start.getMonth() === end.getMonth()) return formatAd(start, "MMMM YYYY", options)
  if (start.getFullYear() === end.getFullYear()) {
    return `${formatAd(start, "MMM", options)} – ${formatAd(end, "MMM YYYY", options)}`
  }
  return `${formatAd(start, "MMM YYYY", options)} – ${formatAd(end, "MMM YYYY", options)}`
}

/** A holiday or event in the month shown, with the days it falls on. */
export type BsCalendarMonthEvent = { event: CalendarEvent; dates: Date[]; holiday: boolean }

function monthEvents(state: BsCalendarState): BsCalendarMonthEvent[] {
  const found = new Map<CalendarEvent, BsCalendarMonthEvent>()
  for (const row of gridOf(state).rows) {
    for (const cell of row) {
      if (cell.outside) continue
      for (const event of cell.events) {
        const entry = found.get(event) ?? { event, dates: [], holiday: event.type === "holiday" }
        entry.dates.push(cell.date)
        found.set(event, entry)
      }
    }
  }
  return [...found.values()]
}

function headingLabel(state: BsCalendarState): string {
  return formatBs(gridOf(state).start, "MMMM YYYY", { lang: state.lang, digits: state.digits })
}

function selectOptions(state: BsCalendarState, kind: "month" | "year") {
  const month = parseBsMonthKey(state.month) ?? { year: LAST.year, month: LAST.month }
  const minMonth = state.min ? safeMonthOf(fromIsoDate(state.min) ?? new Date()) : null
  const maxMonth = state.max ? safeMonthOf(fromIsoDate(state.max) ?? new Date()) : null
  const first = minMonth ?? { year: FIRST.year, month: FIRST.month }
  const last = maxMonth ?? { year: LAST.year, month: LAST.month }
  if (kind === "month") {
    const list = BS_MONTHS[state.lang].long
    return {
      value: month.month,
      options: list.map((label, index) => {
        const index12 = month.year * 12 + index + 1
        return {
          value: index + 1,
          label,
          disabled:
            index12 < first.year * 12 + first.month || index12 > last.year * 12 + last.month,
        }
      }),
    }
  }
  const options = []
  for (let year = first.year; year <= last.year; year++) {
    options.push({ value: year, label: formatDigits(year, state.digits), disabled: false })
  }
  return { value: month.year, options }
}

export const bsCalendar = definePrimitive({
  name: "bs-calendar",
  options: {
    value: "value",
    defaultValue: "value",
    onValueChange: "callback",
    month: "string",
    defaultMonth: "string",
    onMonthChange: "callback",
    min: "value",
    max: "value",
    isDateDisabled: "value",
    events: "value",
    mode: "string",
    range: "value",
    defaultRange: "value",
    onRangeChange: "callback",
    maxDays: "number",
    lang: "string",
    digits: "string",
    weekStartsOn: "number",
    weekdayFormat: "string",
    fixedWeeks: "boolean",
    today: "value",
    disabled: "boolean",
    readOnly: "boolean",
    deselectable: "boolean",
    labels: "value",
  },
  controlled: ["value", "month", "range"],
  state: (options: BsCalendarOptions): BsCalendarState => {
    const value = options.value ?? options.defaultValue ?? null
    const range = options.range ?? options.defaultRange ?? null
    return {
      ...settings(options),
      value,
      range,
      anchor: null,
      hover: null,
      month: initialMonth(options, options.mode === "range" ? (range?.from ?? null) : value),
      focused: null,
    }
  },
  sync: (options) => ({
    ...settings(options),
    ...(options.value === undefined ? {} : { value: options.value }),
    ...(options.range === undefined ? {} : { range: options.range }),
    ...(parseBsMonthKey(options.month ?? "")
      ? { month: toBsMonthKey(clampMonth(parseBsMonthKey(options.month ?? "") as BsMonth)) }
      : {}),
  }),
  api: (context) => {
    const { store } = context
    const change = createChange(context)
    const roving = createRovingFocus(context, {
      slot: "day",
      key: "focused",
      disabled: (day) => blocked(store.get(), day.key),
      focusable: (day) =>
        !isOff(store.get()) &&
        !isOutside(store.get(), day.key) &&
        !outOfBounds(store.get(), day.key),
      preferred: (day) => day.key === preferredDay(store.get()),
      claims: (state, day) => !isOutside(state, day.key) && day.key === preferredDay(state),
      move: (event, { from, rtl }) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return undefined
        return moveDay(event, from.key, store.get(), rtl)
      },
    })

    function setMonth(month: string, reason: BsCalendarMonthChangeReason, event?: Event): boolean {
      const parsed = parseBsMonthKey(month)
      if (!parsed) return false
      const key = toBsMonthKey(clampMonth(parsed))
      if (key === store.get().month) return true
      return change("month", key, { reason, event })
    }

    function reveal(iso: string, reason: BsCalendarMonthChangeReason, event?: Event) {
      const date = fromIsoDate(iso)
      const month = date && safeMonthOf(date)
      if (month) setMonth(toBsMonthKey(month), reason, event)
    }

    function setValue(
      value: Date | null,
      reason: BsCalendarValueChangeReason,
      event?: Event,
    ): boolean {
      return change("value", value, { reason, event })
    }

    function pickRange(iso: string, event?: Event) {
      const state = store.get()
      if (state.anchor === null) {
        store.set({ anchor: iso, hover: iso })
        return
      }
      const [from, to] = state.anchor <= iso ? [state.anchor, iso] : [iso, state.anchor]
      store.set({ anchor: null, hover: null })
      const fromDate = fromIsoDate(from)
      const toDate = fromIsoDate(to)
      if (fromDate && toDate) {
        change("range", { from: fromDate, to: toDate }, { reason: "item-press", event })
      }
    }

    function pick(iso: string, event?: Event) {
      const state = store.get()
      if (isOff(state) || state.readOnly || blocked(state, iso)) return
      if (state.mode === "range") {
        pickRange(iso, event)
        return
      }
      if (state.deselectable && valueKey(state) === iso) {
        setValue(null, "item-press", event)
        return
      }
      const date = fromIsoDate(iso)
      if (date) setValue(date, "item-press", event)
    }

    return {
      roving,
      getValue: () => store.get().value,
      setValue: (value: Date | null) => setValue(value, "imperative"),
      getRange: () => store.get().range,
      setRange: (range: BsDateRange | null) => {
        store.set({ anchor: null, hover: null })
        return change("range", range, { reason: "imperative" })
      },
      getMonth: () => store.get().month,
      setMonth: (month: string) => setMonth(month, "imperative"),
      previous: () => {
        const target = stepTarget(store.get(), -1)
        return !target.disabled && setMonth(target.month, "imperative")
      },
      next: () => {
        const target = stepTarget(store.get(), 1)
        return !target.disabled && setMonth(target.month, "imperative")
      },
      /** Focuses a day, turning to its month first, or the day with the tab stop. */
      focus(date?: Date) {
        if (!date) return roving.focus(store.get().focused ?? undefined)
        const iso = toIsoDate(date)
        reveal(iso, "imperative")
        roving.focus(iso)
      },
      internal: {
        step(direction: -1 | 1, event?: Event) {
          const target = stepTarget(store.get(), direction)
          if (!target.disabled)
            setMonth(target.month, direction < 0 ? "previous-press" : "next-press", event)
        },
        select(kind: "month" | "year", raw: number, event?: Event) {
          if (!Number.isInteger(raw)) return
          const month = parseBsMonthKey(store.get().month)
          if (!month) return
          const next =
            kind === "month" ? { year: month.year, month: raw } : { year: raw, month: month.month }
          setMonth(toBsMonthKey(next), "select-change", event)
        },
        press(iso: string, event?: Event, el?: HTMLElement) {
          const state = store.get()
          if (isOff(state)) return
          if (
            el &&
            !isOutside(state, iso) &&
            !outOfBounds(state, iso) &&
            el.ownerDocument.activeElement !== el
          ) {
            el.focus({ preventScroll: true })
          }
          pick(iso, event)
          if (isOutside(store.get(), iso) && !outOfBounds(state, iso)) {
            reveal(iso, "item-press", event)
            roving.focus(iso)
          }
        },
        keydown(event: KeyboardEvent, el: HTMLElement, iso: string) {
          if (event.defaultPrevented) return
          if (
            (event.key === "Enter" || event.key === " ") &&
            !event.altKey &&
            !event.ctrlKey &&
            !event.metaKey
          ) {
            event.preventDefault()
            pick(iso, event)
            return
          }
          if (event.key === "Escape" && store.get().anchor !== null) {
            event.preventDefault()
            store.set({ anchor: null, hover: null })
            return
          }
          const moved = roving.keydown(event, el)
          if (!moved || moved.key === moved.from) return
          if (store.get().anchor !== null) store.set({ hover: moved.key })
          reveal(moved.key, "list-navigation", event)
        },
        hover(iso: string) {
          if (store.get().anchor !== null) store.set({ hover: iso })
        },
        bindRoot() {
          if (context.options().today === undefined) {
            const now = new Date()
            store.set({ today: new Date(now.getFullYear(), now.getMonth(), now.getDate()) })
          }
        },
      },
    }
  },
  slots: (slot) => ({
    root: slot<
      {},
      {
        value: Date | null
        range: BsDateRange | null
        picking: boolean
        month: string
        disabled: boolean
        readOnly: boolean
      }
    >({
      state: (state) => ({
        value: state.value,
        range: state.range,
        picking: state.anchor !== null,
        month: state.month,
        disabled: isOff(state),
        readOnly: state.readOnly,
      }),
      attrs: (state) => ({
        lang: state.lang,
        "data-mode": state.mode,
        "data-picking": state.anchor !== null ? "" : undefined,
        "data-disabled": isOff(state) ? "" : undefined,
        "data-readonly": state.readOnly ? "" : undefined,
      }),
      bind: (_el, { api }) => {
        api.internal.bindRoot()
      },
    }),
    heading: slot<{}, { month: string; label: string; adLabel: string }>({
      state: (state) => ({
        month: state.month,
        label: headingLabel(state),
        adLabel: adHeadingLabel(state),
      }),
      attrs: (_state, { id }) => ({ id: `${id}-heading`, "aria-live": "polite" }),
    }),
    previous: slot<{}, { month: string; disabled: boolean }>({
      state: (state) => stepTarget(state, -1),
      attrs: (state) => {
        const { disabled } = stepTarget(state, -1)
        return {
          type: "button",
          "aria-label": state.labels.previous,
          "aria-disabled": disabled ? "true" : undefined,
          "data-disabled": disabled ? "" : undefined,
        }
      },
      press: ({ api }, event) => api.internal.step(-1, event),
    }),
    next: slot<{}, { month: string; disabled: boolean }>({
      state: (state) => stepTarget(state, 1),
      attrs: (state) => {
        const { disabled } = stepTarget(state, 1)
        return {
          type: "button",
          "aria-label": state.labels.next,
          "aria-disabled": disabled ? "true" : undefined,
          "data-disabled": disabled ? "" : undefined,
        }
      },
      press: ({ api }, event) => api.internal.step(1, event),
    }),
    "month-select": slot<{}, ReturnType<typeof selectOptions>>({
      state: (state) => selectOptions(state, "month"),
      attrs: (state) => ({
        "aria-label": state.labels.month,
        disabled: isOff(state) ? "" : undefined,
      }),
      on: {
        change: (event, { api }) =>
          api.internal.select("month", Number((event.target as HTMLSelectElement).value), event),
      },
      bind: (el, { store }) => {
        const select = el as HTMLSelectElement
        const write = () => {
          const value = String(selectOptions(store.get(), "month").value)
          if (select.value !== value) select.value = value
        }
        write()
        return store.subscribe(write)
      },
    }),
    "year-select": slot<{}, ReturnType<typeof selectOptions>>({
      state: (state) => selectOptions(state, "year"),
      attrs: (state) => ({
        "aria-label": state.labels.year,
        disabled: isOff(state) ? "" : undefined,
      }),
      on: {
        change: (event, { api }) =>
          api.internal.select("year", Number((event.target as HTMLSelectElement).value), event),
      },
      bind: (el, { store }) => {
        const select = el as HTMLSelectElement
        const write = () => {
          const value = String(selectOptions(store.get(), "year").value)
          if (select.value !== value) select.value = value
        }
        write()
        return store.subscribe(write)
      },
    }),
    grid: slot<{}, { month: string; rows: BsCalendarCell[][]; weekdays: number[] }>({
      role: "grid",
      keys: { none: "Focus stays on a day, whose keydown handles the keys." },
      state: (state) => {
        const grid = gridOf(state)
        return { month: state.month, rows: grid.rows, weekdays: grid.weekdays }
      },
      attrs: (state) => ({
        "aria-label": headingLabel(state),
        "aria-readonly": state.readOnly ? "true" : undefined,
        "aria-disabled": isOff(state) ? "true" : undefined,
        "aria-multiselectable": state.mode === "range" ? "true" : undefined,
        "data-disabled": isOff(state) ? "" : undefined,
      }),
    }),
    events: slot<{}, { month: string; events: BsCalendarMonthEvent[] }>({
      state: (state) => ({ month: state.month, events: monthEvents(state) }),
      attrs: (state) => ({
        "aria-label": state.lang === "ne" ? "बिदा र कार्यक्रम" : "Holidays and events",
        "data-empty": monthEvents(state).length === 0 ? "" : undefined,
      }),
    }),
    weekdays: slot({ role: "row" }),
    weekday: slot<{ index: number }, { weekday: number; label: string; name: string }>({
      role: "columnheader",
      props: { index: "number" },
      state: (state, { props }) => {
        const weekday = (state.weekStartsOn + props.index) % 7
        return {
          weekday,
          label: names(state)[weekday] ?? "",
          name: WEEKDAYS[state.lang].long[weekday] ?? "",
        }
      },
      attrs: (state, { props }) => {
        const weekday = (state.weekStartsOn + props.index) % 7
        return {
          "aria-label": WEEKDAYS[state.lang].long[weekday],
          "data-saturday": weekday === 6 ? "" : undefined,
        }
      },
    }),
    week: slot({ role: "row" }),
    day: slot<{ value: string }, BsCalendarDayState>({
      role: "gridcell",
      focus: (state, { props }) =>
        isOutside(state, props.value)
          ? {
              none: "Days of the months around fill the first and last weeks; focus moves through this month's days.",
            }
          : "roving",
      props: { value: "string" },
      selects: selects({ focused: ({ key }) => [key, null] }),
      state: (state, { props }) => dayState(state, props.value),
      attrs: (state, part) => {
        const day = dayState(state, part.props.value)
        return {
          tabindex:
            isOff(state) || day.outside || outOfBounds(state, part.props.value)
              ? undefined
              : part.api.roving.tabIndex(state, part),
          "aria-label": Number.isNaN(day.date.getTime())
            ? undefined
            : formatBs(day.date, "full", { lang: state.lang, digits: state.digits }),
          "aria-selected": day.outside ? undefined : String(day.selected),
          "aria-disabled": day.disabled ? "true" : undefined,
          "aria-current": day.today ? "date" : undefined,
          "data-value": part.props.value,
          "data-selected": day.selected ? "" : undefined,
          "data-today": day.today ? "" : undefined,
          "data-outside": day.outside ? "" : undefined,
          "data-disabled": day.disabled ? "" : undefined,
          "data-saturday": day.saturday ? "" : undefined,
          "data-holiday": day.holiday ? "" : undefined,
          "data-event": day.events.length > 0 ? "" : undefined,
          "data-range-start": day.rangeStart ? "" : undefined,
          "data-range-end": day.rangeEnd ? "" : undefined,
          "data-range-middle": day.inRange ? "" : undefined,
          "data-preview": day.preview && day.selected ? "" : undefined,
        }
      },
      press: ({ api, props, el }, event) => api.internal.press(props.value, event, el ?? undefined),
      on: {
        keydown: (event, { api, el, props }) => {
          if (el) api.internal.keydown(event as KeyboardEvent, el, props.value)
        },
        pointerenter: (_event, { api, props }) => api.internal.hover(props.value),
        mousedown: (event, { store, props }) => {
          // A press on a day past min or max changes nothing; keep focus where it was.
          if (outOfBounds(store.get(), props.value)) event.preventDefault()
        },
      },
      bind: (el, part) => part.api.roving.bind(el, part),
    }),
  }),
  agent: { actions: ["setValue", "setMonth", "previous", "next"] },
})
