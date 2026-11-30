import { formatBs, type Lang } from "@nepali-ui/core"
import {
  type BsCalendarCell,
  type BsCalendarLabels,
  type BsCalendarMonthEvent,
  type BsDateRange,
  bsCalendar,
} from "@nepali-ui/primitives"
import { type PrimitiveHandle, usePart, usePrimitive } from "@ui-sdk/vue/primitive"
import type { CalendarEvent } from "nepali-day-picker/holidays"
import { getEventName } from "nepali-day-picker/holidays"
import {
  defineComponent,
  Fragment,
  h,
  type InjectionKey,
  inject,
  type PropType,
  provide,
  type Slot,
} from "vue"
import { useNepaliUI } from "./provider"

type Handle = PrimitiveHandle<typeof bsCalendar>
type GridState = { month: string; rows: BsCalendarCell[][]; weekdays: number[] }

const CalendarKey: InjectionKey<Handle> = Symbol("bs-calendar")
const GridKey: InjectionKey<{ state: GridState }> = Symbol("bs-calendar-grid")

function useCalendar(part: string): Handle {
  const handle = inject(CalendarKey, null)
  if (!handle) throw new Error(`${part} must be used inside <BsCalendar>.`)
  return handle
}

function useGrid(part: string) {
  const grid = inject(GridKey, null)
  if (!grid) throw new Error(`${part} must be used inside <BsCalendarGrid>.`)
  return grid
}

/** A slot's content from its scope, or undefined when the slot isn't given. */
function slotContent(slot: Slot | undefined, scope: Record<string, unknown>) {
  return slot ? slot(scope) : undefined
}

// Vue turns a missing boolean prop into `false`; these stay `undefined` so the primitive's defaults apply.
const optionalBoolean = { type: Boolean, default: undefined } as const

/**
 * The calendar's settings besides its value and month, shared with the date pickers that wrap
 * it.
 */
export const calendarSettingsProps = {
  min: { type: Date, default: undefined },
  max: { type: Date, default: undefined },
  maxDays: { type: Number, default: undefined },
  isDateDisabled: { type: Function as PropType<(date: Date) => boolean>, default: undefined },
  events: { type: Array as PropType<readonly CalendarEvent[]>, default: undefined },
  lang: { type: String as PropType<Lang>, default: undefined },
  digits: { type: String as PropType<Lang>, default: undefined },
  weekStartsOn: { type: Number, default: undefined },
  weekdayFormat: { type: String as PropType<"narrow" | "short" | "long">, default: undefined },
  fixedWeeks: optionalBoolean,
  today: { type: Date, default: undefined },
  disabled: optionalBoolean,
  readOnly: optionalBoolean,
  deselectable: optionalBoolean,
  labels: { type: Object as PropType<Partial<BsCalendarLabels>>, default: undefined },
} as const

export type CalendarSettingsKey = keyof typeof calendarSettingsProps

/** The calendar settings set on `props`, leaving out the unset ones. */
export function pickCalendarSettings(props: Record<string, unknown>): Record<string, unknown> {
  const settings: Record<string, unknown> = {}
  for (const key of Object.keys(calendarSettingsProps)) {
    if (props[key] !== undefined) settings[key] = props[key]
  }
  return settings
}

/**
 * A Bikram Sambat month calendar. Without content it renders a heading, Previous and Next, and the
 * grid. Supports `v-model:value`, `v-model:range` (with `mode="range"`) and `v-model:month`.
 */
export const BsCalendar = defineComponent({
  name: "BsCalendar",
  inheritAttrs: false,
  props: {
    mode: { type: String as PropType<"single" | "range">, default: undefined },
    value: { type: Object as PropType<Date | null>, default: undefined },
    defaultValue: { type: Object as PropType<Date | null>, default: undefined },
    range: { type: Object as PropType<BsDateRange | null>, default: undefined },
    defaultRange: { type: Object as PropType<BsDateRange | null>, default: undefined },
    month: { type: String, default: undefined },
    defaultMonth: { type: String, default: undefined },
    min: { type: Date, default: undefined },
    max: { type: Date, default: undefined },
    maxDays: { type: Number, default: undefined },
    isDateDisabled: { type: Function as PropType<(date: Date) => boolean>, default: undefined },
    events: { type: Array as PropType<readonly CalendarEvent[]>, default: undefined },
    lang: { type: String as PropType<Lang>, default: undefined },
    digits: { type: String as PropType<Lang>, default: undefined },
    weekStartsOn: { type: Number, default: undefined },
    weekdayFormat: { type: String as PropType<"narrow" | "short" | "long">, default: undefined },
    fixedWeeks: optionalBoolean,
    today: { type: Date, default: undefined },
    disabled: optionalBoolean,
    readOnly: optionalBoolean,
    deselectable: optionalBoolean,
    labels: { type: Object as PropType<Partial<BsCalendarLabels>>, default: undefined },
  },
  emits: [
    "value-change",
    "update:value",
    "range-change",
    "update:range",
    "month-change",
    "update:month",
  ],
  setup(props, { emit, slots }) {
    const settings = useNepaliUI()
    const handle = usePrimitive(bsCalendar, () => ({
      mode: props.mode,
      value: props.value,
      defaultValue: props.defaultValue,
      range: props.range,
      defaultRange: props.defaultRange,
      month: props.month,
      defaultMonth: props.defaultMonth,
      min: props.min,
      max: props.max,
      maxDays: props.maxDays,
      isDateDisabled: props.isDateDisabled,
      events: props.events,
      lang: props.lang ?? settings.lang,
      digits: props.digits ?? props.lang ?? settings.digits,
      weekStartsOn: props.weekStartsOn ?? settings.weekStartsOn,
      weekdayFormat: props.weekdayFormat,
      fixedWeeks: props.fixedWeeks,
      today: props.today,
      disabled: props.disabled,
      readOnly: props.readOnly,
      deselectable: props.deselectable,
      labels: props.labels,
      onValueChange(value, details) {
        emit("value-change", value, details)
        if (!details.canceled) emit("update:value", value)
      },
      onRangeChange(range, details) {
        emit("range-change", range, details)
        if (!details.canceled) emit("update:range", range)
      },
      onMonthChange(month, details) {
        emit("month-change", month, details)
        if (!details.canceled) emit("update:month", month)
      },
    }))
    provide(CalendarKey, handle)
    return usePart(handle, "root", undefined, undefined, {
      tag: "div",
      children: (state) =>
        slotContent(slots.default, { state }) ?? [
          h("div", { "data-slot": "bs-calendar-header" }, [
            h(BsCalendarPrevious),
            h(BsCalendarHeading),
            h(BsCalendarNext),
          ]),
          h(BsCalendarGrid),
        ],
    })
  },
})

/** The month shown. Its default slot receives `{ state }` with `label` and `adLabel`. */
export const BsCalendarHeading = defineComponent({
  name: "BsCalendarHeading",
  inheritAttrs: false,
  setup(_, { slots }) {
    return usePart(useCalendar("BsCalendarHeading"), "heading", undefined, undefined, {
      tag: "h2",
      children: (state) => slotContent(slots.default, { state }) ?? state.label,
    })
  },
})

function stepPart(name: "previous" | "next", glyph: string) {
  return defineComponent({
    name: name === "previous" ? "BsCalendarPrevious" : "BsCalendarNext",
    inheritAttrs: false,
    setup(_, { slots }) {
      return usePart(useCalendar(name), name, undefined, undefined, {
        tag: "button",
        children: (state) => slotContent(slots.default, { state }) ?? glyph,
      })
    },
  })
}

/** Shows the month before. */
export const BsCalendarPrevious = stepPart("previous", "‹")
/** Shows the month after. */
export const BsCalendarNext = stepPart("next", "›")

function selectPart(name: "month-select" | "year-select") {
  return defineComponent({
    name: name === "month-select" ? "BsCalendarMonthSelect" : "BsCalendarYearSelect",
    inheritAttrs: false,
    setup() {
      return usePart(useCalendar(name), name, undefined, undefined, {
        tag: "select",
        children: (state) =>
          state.options.map((option) =>
            h(
              "option",
              { key: option.value, value: option.value, disabled: option.disabled },
              option.label,
            ),
          ),
      })
    },
  })
}

/** A native select of the BS months. */
export const BsCalendarMonthSelect = selectPart("month-select")
/** A native select of the BS years. */
export const BsCalendarYearSelect = selectPart("year-select")

/** The month's grid, a table. Without content it renders its weekdays and weeks. */
export const BsCalendarGrid = defineComponent({
  name: "BsCalendarGrid",
  inheritAttrs: false,
  setup(_, { slots }) {
    const grid = usePart(useCalendar("BsCalendarGrid"), "grid", undefined, undefined, {
      tag: "table",
      children: (state) =>
        slotContent(slots.default, { state }) ?? [h(BsCalendarWeekdays), h(BsCalendarWeeks)],
    })
    provide(GridKey, {
      get state() {
        return grid.state as GridState
      },
    })
    return grid
  },
})

/** The header row; its default slot receives `{ index }` for each column. */
export const BsCalendarWeekdays = defineComponent({
  name: "BsCalendarWeekdays",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    const handle = useCalendar("BsCalendarWeekdays")
    const grid = useGrid("BsCalendarWeekdays")
    return () =>
      h(
        "thead",
        attrs,
        h(
          "tr",
          handle.slot("weekdays"),
          grid.state.weekdays.map((weekday, index) =>
            slots.default
              ? h(Fragment, { key: weekday }, slots.default({ index }))
              : h(BsCalendarWeekday, { key: weekday, index }),
          ),
        ),
      )
  },
})

/** A weekday's column header. */
export const BsCalendarWeekday = defineComponent({
  name: "BsCalendarWeekday",
  inheritAttrs: false,
  props: { index: { type: Number, required: true } },
  setup(props, { slots }) {
    return usePart(
      useCalendar("BsCalendarWeekday"),
      "weekday",
      () => ({ index: props.index, id: String(props.index) }) as { index: number },
      undefined,
      {
        tag: "th",
        children: (state) => slotContent(slots.default, { state }) ?? state.label,
      },
    )
  },
})

/** The weeks of the month. Its default slot receives `{ cell }` to render a day yourself. */
export const BsCalendarWeeks = defineComponent({
  name: "BsCalendarWeeks",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    const handle = useCalendar("BsCalendarWeeks")
    const grid = useGrid("BsCalendarWeeks")
    return () =>
      h(
        "tbody",
        attrs,
        grid.state.rows.map((week, index) =>
          h(
            "tr",
            { key: week[0]?.key ?? index, ...handle.slot("week") },
            week.map((cell) =>
              !cell.inRange
                ? h("td", { key: cell.key })
                : slots.default
                  ? h(Fragment, { key: cell.key }, slots.default({ cell }))
                  : h(BsCalendarDay, { key: cell.key, value: cell.key }),
            ),
          ),
        ),
      )
  },
})

/** A day, keyed by its AD date. Its default slot receives `{ state }` with `label`, `adLabel`, `holiday`… */
export const BsCalendarDay = defineComponent({
  name: "BsCalendarDay",
  inheritAttrs: false,
  props: { value: { type: String, required: true } },
  setup(props, { slots }) {
    return usePart(useCalendar("BsCalendarDay"), "day", () => ({ value: props.value }), undefined, {
      tag: "td",
      children: (state) => slotContent(slots.default, { state }) ?? state.label,
    })
  },
})

function eventKey(entry: BsCalendarMonthEvent): string {
  const name = entry.event.name
  return `${entry.dates[0]?.getTime() ?? 0}-${typeof name === "string" ? name : (name.en ?? name.ne)}`
}

/** The month's holidays and events, a list. Its default slot receives `{ state }` with `events`. */
export const BsCalendarEvents = defineComponent({
  name: "BsCalendarEvents",
  inheritAttrs: false,
  setup(_, { slots }) {
    const handle = useCalendar("BsCalendarEvents")
    return usePart(handle, "events", undefined, undefined, {
      tag: "ul",
      children: (state) => {
        const custom = slotContent(slots.default, { state })
        if (custom) return custom
        const { lang, digits } = handle.state
        const day = (date: Date) => formatBs(date, "D", { lang, digits })
        return state.events.map((entry) => {
          const first = entry.dates[0]
          const last = entry.dates.at(-1)
          const days =
            first && last && first !== last ? `${day(first)}–${day(last)}` : first ? day(first) : ""
          return h(
            "li",
            {
              key: eventKey(entry),
              "data-slot": "bs-calendar-event",
              "data-holiday": entry.holiday ? "" : undefined,
            },
            [
              h("span", { "data-slot": "bs-calendar-event-days" }, days),
              " ",
              h("span", { "data-slot": "bs-calendar-event-name" }, getEventName(entry.event, lang)),
            ],
          )
        })
      },
    })
  },
})
