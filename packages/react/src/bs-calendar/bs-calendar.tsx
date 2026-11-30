"use client"

import { formatBs } from "@nepali-ui/core"
import {
  type BsCalendarCell,
  type BsCalendarDayState,
  type BsCalendarMonthEvent,
  type BsCalendarOptions,
  type BsDateRange,
  bsCalendar,
} from "@nepali-ui/primitives"
import {
  type PartProps,
  type PrimitiveHandle,
  usePart,
  usePrimitive,
} from "@ui-sdk/react/primitive"
import { getEventName } from "nepali-day-picker/holidays"
import * as React from "react"
import { useNepaliUI } from "../provider"

type Handle = PrimitiveHandle<typeof bsCalendar>
type GridState = { month: string; rows: BsCalendarCell[][]; weekdays: number[] }

const CalendarContext = React.createContext<Handle | null>(null)
const GridContext = React.createContext<GridState | null>(null)

function useCalendar(part: string): Handle {
  const handle = React.useContext(CalendarContext)
  if (!handle) throw new Error(`${part} must be used inside <BsCalendar>.`)
  return handle
}

function useGrid(part: string): GridState {
  const grid = React.useContext(GridContext)
  if (!grid) throw new Error(`${part} must be used inside <BsCalendarGrid>.`)
  return grid
}

type RootState = {
  value: Date | null
  range: BsDateRange | null
  picking: boolean
  month: string
  disabled: boolean
  readOnly: boolean
}

export type BsCalendarProps = BsCalendarOptions &
  Omit<PartProps<"div", RootState>, "defaultValue" | "onChange">

/**
 * A Bikram Sambat month calendar. Without children it renders a heading, Previous and Next, and
 * the grid; with children you lay the parts out yourself.
 *
 * ```tsx
 * <BsCalendar value={date} onValueChange={setDate} events={NEPAL_HOLIDAYS} />
 * ```
 */
export function BsCalendar({
  value,
  defaultValue,
  onValueChange,
  month,
  defaultMonth,
  onMonthChange,
  mode,
  range,
  defaultRange,
  onRangeChange,
  maxDays,
  min,
  max,
  isDateDisabled,
  events,
  lang,
  digits,
  weekStartsOn,
  weekdayFormat,
  fixedWeeks,
  today,
  disabled,
  readOnly,
  deselectable,
  labels,
  children,
  ...props
}: BsCalendarProps) {
  const settings = useNepaliUI()
  const handle = usePrimitive(bsCalendar, {
    value,
    defaultValue,
    onValueChange,
    month,
    defaultMonth,
    onMonthChange,
    mode,
    range,
    defaultRange,
    onRangeChange,
    maxDays,
    min,
    max,
    isDateDisabled,
    events,
    lang: lang ?? settings.lang,
    digits: digits ?? lang ?? settings.digits,
    weekStartsOn: weekStartsOn ?? settings.weekStartsOn,
    weekdayFormat,
    fixedWeeks,
    today,
    disabled,
    readOnly,
    deselectable,
    labels,
  })
  const content =
    children === undefined ? (
      <>
        <div data-slot="bs-calendar-header">
          <BsCalendarPrevious />
          <BsCalendarHeading />
          <BsCalendarNext />
        </div>
        <BsCalendarGrid />
      </>
    ) : (
      children
    )
  return (
    <CalendarContext.Provider value={handle}>
      {usePart(handle, "root", {}, { ...props, children: content }, "div")}
    </CalendarContext.Provider>
  )
}

const headingLabel = (state: { label: string }) => state.label

/** The month shown, like "मंसिर २०८३". Screen readers hear it change. */
export function BsCalendarHeading({
  children = headingLabel,
  ...props
}: PartProps<"h2", { month: string; label: string; adLabel: string }>) {
  return usePart(useCalendar("BsCalendarHeading"), "heading", {}, { ...props, children }, "h2")
}

/** Shows the month before. Its screen-reader name follows `lang`, or `labels.previous`. */
export function BsCalendarPrevious({
  children = "‹",
  ...props
}: PartProps<"button", { month: string; disabled: boolean }>) {
  return usePart(
    useCalendar("BsCalendarPrevious"),
    "previous",
    {},
    { ...props, children },
    "button",
  )
}

/** Shows the month after. Its screen-reader name follows `lang`, or `labels.next`. */
export function BsCalendarNext({
  children = "›",
  ...props
}: PartProps<"button", { month: string; disabled: boolean }>) {
  return usePart(useCalendar("BsCalendarNext"), "next", {}, { ...props, children }, "button")
}

type SelectState = {
  value: number
  options: { value: number; label: string; disabled: boolean }[]
}
const selectOptions = (state: SelectState) =>
  state.options.map((option) => (
    <option key={option.value} value={option.value} disabled={option.disabled}>
      {option.label}
    </option>
  ))

/** A native select of the BS months, which turns the month shown. */
export function BsCalendarMonthSelect({
  children = selectOptions,
  ...props
}: Omit<PartProps<"select", SelectState>, "value" | "defaultValue">) {
  return usePart(
    useCalendar("BsCalendarMonthSelect"),
    "month-select",
    {},
    { ...props, children },
    "select",
  )
}

/** A native select of the BS years from `min` to `max`, or the whole supported range. */
export function BsCalendarYearSelect({
  children = selectOptions,
  ...props
}: Omit<PartProps<"select", SelectState>, "value" | "defaultValue">) {
  return usePart(
    useCalendar("BsCalendarYearSelect"),
    "year-select",
    {},
    { ...props, children },
    "select",
  )
}

/** The month's grid, a table. Without children it renders its weekdays and weeks. */
export function BsCalendarGrid({ children, ...props }: PartProps<"table", GridState>) {
  const content = (state: GridState) => (
    <GridScope state={state}>
      {children === undefined ? (
        <>
          <BsCalendarWeekdays />
          <BsCalendarWeeks />
        </>
      ) : typeof children === "function" ? (
        children(state)
      ) : (
        children
      )}
    </GridScope>
  )
  return usePart(
    useCalendar("BsCalendarGrid"),
    "grid",
    {},
    { ...props, children: content },
    "table",
  )
}

function GridScope({ state, children }: { state: GridState; children: React.ReactNode }) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: the grid only changes with these.
  const value = React.useMemo(() => state, [state.month, state.rows])
  return <GridContext.Provider value={value}>{children}</GridContext.Provider>
}

/**
 * The header row. Its children can be a function of the column's index, like
 * `(index) => <BsCalendarWeekday index={index} className="…" />`.
 */
export function BsCalendarWeekdays({
  children,
  ...props
}: Omit<React.ComponentProps<"thead">, "children"> & {
  children?: (index: number) => React.ReactNode
}) {
  const handle = useCalendar("BsCalendarWeekdays")
  const grid = useGrid("BsCalendarWeekdays")
  const row = usePart(
    handle,
    "weekdays",
    {},
    {
      children: grid.weekdays.map((weekday, index) => (
        <React.Fragment key={weekday}>
          {children ? children(index) : <BsCalendarWeekday index={index} />}
        </React.Fragment>
      )),
    },
    "tr",
  )
  return <thead {...props}>{row}</thead>
}

const weekdayLabel = (state: { label: string }) => state.label

/** A weekday's column header. Shows its name in `weekdayFormat` unless it has children. */
export function BsCalendarWeekday({
  index,
  children = weekdayLabel,
  ...props
}: PartProps<"th", { weekday: number; label: string; name: string }> & { index: number }) {
  return usePart(
    useCalendar("BsCalendarWeekday"),
    "weekday",
    { index },
    { scope: "col", ...props, children },
    "th",
  )
}

/**
 * The weeks of the month. Its children can be a function of a cell, like
 * `(cell) => <BsCalendarDay value={cell.key} className="…" />`.
 */
export function BsCalendarWeeks({
  children,
  ...props
}: Omit<React.ComponentProps<"tbody">, "children"> & {
  children?: (cell: BsCalendarCell) => React.ReactNode
}) {
  const grid = useGrid("BsCalendarWeeks")
  return (
    <tbody {...props}>
      {grid.rows.map((week, index) => (
        <BsCalendarWeek key={week[0]?.key ?? index} week={week} render={children} />
      ))}
    </tbody>
  )
}

function BsCalendarWeek({
  week,
  render,
}: {
  week: BsCalendarCell[]
  render: ((cell: BsCalendarCell) => React.ReactNode) | undefined
}) {
  return usePart(
    useCalendar("BsCalendarWeeks"),
    "week",
    {},
    {
      children: week.map((cell) =>
        cell.inRange ? (
          <React.Fragment key={cell.key}>
            {render ? render(cell) : <BsCalendarDay value={cell.key} />}
          </React.Fragment>
        ) : (
          <td key={cell.key} />
        ),
      ),
    },
    "tr",
  )
}

const dayLabel = (state: BsCalendarDayState) => state.label

/**
 * A day, keyed by its AD date `"YYYY-MM-DD"`. Shows the BS day of the month unless it has
 * children; children can be a function of the day's state, which has `bs`, `ad`, `adLabel`,
 * `holiday`, `events` and the rest. Arrow keys move between days.
 */
export function BsCalendarDay({
  value,
  children = dayLabel,
  ...props
}: Omit<PartProps<"td", BsCalendarDayState>, "value"> & { value: string }) {
  return usePart(useCalendar("BsCalendarDay"), "day", { value }, { ...props, children }, "td")
}

const defaultEvents = (state: { events: BsCalendarMonthEvent[] }) =>
  state.events.map((entry) => <BsCalendarEvent key={eventKey(entry)} entry={entry} />)

function eventKey(entry: BsCalendarMonthEvent): string {
  return `${entry.dates[0]?.getTime() ?? 0}-${typeof entry.event.name === "string" ? entry.event.name : (entry.event.name.en ?? entry.event.name.ne)}`
}

/**
 * The holidays and events of the month shown, as a list. Children can be a function of the
 * events, to lay them out yourself; each entry has the event, its days and whether it's a holiday.
 */
export function BsCalendarEvents({
  children = defaultEvents,
  ...props
}: PartProps<"ul", { month: string; events: BsCalendarMonthEvent[] }>) {
  return usePart(useCalendar("BsCalendarEvents"), "events", {}, { ...props, children }, "ul")
}

/** One entry of `BsCalendarEvents`: its days in BS and its name, in the calendar's language. */
export function BsCalendarEvent({
  entry,
  ...props
}: React.ComponentProps<"li"> & { entry: BsCalendarMonthEvent }) {
  const handle = useCalendar("BsCalendarEvent")
  const { lang, digits } = handle.instance.get()
  const first = entry.dates[0]
  const last = entry.dates.at(-1)
  const day = (date: Date) => formatBs(date, "D", { lang, digits })
  const days =
    first && last && first !== last ? `${day(first)}–${day(last)}` : first ? day(first) : ""
  return (
    <li data-slot="bs-calendar-event" data-holiday={entry.holiday ? "" : undefined} {...props}>
      <span data-slot="bs-calendar-event-days">{days}</span>{" "}
      <span data-slot="bs-calendar-event-name">{getEventName(entry.event, lang)}</span>
    </li>
  )
}

export { CalendarContext as BsCalendarContext }
