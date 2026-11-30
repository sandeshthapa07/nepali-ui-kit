"use client"

import {
  formatBs,
  getRangePresets,
  type Pattern,
  type RangePreset,
  type RangePresetId,
  toIsoDate,
} from "@nepali-ui/core"
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover"
import type { PartProps } from "@ui-sdk/react/primitive"
import * as React from "react"
import { BsCalendar, type BsCalendarProps } from "../bs-calendar/bs-calendar"
import type { BsCalendarOptions, BsDateRange } from "../bs-calendar/primitive"
import { Part, useControllable } from "../internal"
import { useNepaliUI } from "../provider"

type CalendarSettings = Omit<
  BsCalendarOptions,
  | "mode"
  | "value"
  | "defaultValue"
  | "onValueChange"
  | "range"
  | "defaultRange"
  | "onRangeChange"
  | "month"
  | "defaultMonth"
  | "onMonthChange"
>

type RangeContextValue = {
  range: BsDateRange | null
  setRange: (range: BsDateRange | null) => void
  calendar: CalendarSettings
  presets: RangePreset[]
  format: Pattern
  placeholder: string
  close: () => void
  closeOnSelect: boolean
  startName: string | undefined
  endName: string | undefined
}

const RangeContext = React.createContext<RangeContextValue | null>(null)

function useRange(part: string): RangeContextValue {
  const context = React.useContext(RangeContext)
  if (!context) throw new Error(`${part} must be used inside <NepaliDateRangePicker>.`)
  return context
}

export type NepaliDateRangePickerProps = CalendarSettings & {
  /** The picked range of plain `Date`s, both ends included. Pass it to control the picker. */
  value?: BsDateRange | null
  defaultValue?: BsDateRange | null
  onValueChange?: (value: BsDateRange | null) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Shortcuts beside the calendar: ids of ready-made ones (BS months and Nepal's fiscal year), your
   * own `{ id, label, range }`, or `false` for none. Default: every ready-made one.
   */
  presets?: readonly (RangePresetId | RangePreset)[] | false
  /** How the trigger writes each end. Default `"medium"` (१२ बैशाख २०८२). */
  format?: Pattern
  placeholder?: string
  /** Close once both ends are picked. Default `true`. */
  closeOnSelect?: boolean
  /** Submit the ends as AD `"YYYY-MM-DD"` under these names, through hidden inputs. */
  startName?: string
  endName?: string
  children?: React.ReactNode
}

/**
 * Picks a range of BS days in a ui-sdk Popover, with presets such as "this month" and "this fiscal
 * year". Without children it renders the trigger, the popover and the hidden inputs.
 *
 * ```tsx
 * <NepaliDateRangePicker startName="from" endName="to" maxDays={366} />
 * ```
 */
export function NepaliDateRangePicker({
  value,
  defaultValue = null,
  onValueChange,
  open,
  defaultOpen = false,
  onOpenChange,
  presets,
  format = "medium",
  placeholder,
  closeOnSelect = true,
  startName,
  endName,
  children,
  ...calendar
}: NepaliDateRangePickerProps) {
  const settings = useNepaliUI()
  const lang = calendar.lang ?? settings.lang
  const [range, setRange] = useControllable(value, defaultValue, onValueChange)
  const [isOpen, setOpen] = useControllable(open, defaultOpen, onOpenChange)

  const resolved = React.useMemo(() => {
    if (presets === false) return []
    const ids = (presets ?? []).filter((item): item is RangePresetId => typeof item === "string")
    const ready = getRangePresets({
      lang,
      ...(presets ? { ids } : {}),
      ...(calendar.today ? { today: calendar.today } : {}),
    })
    if (!presets) return ready
    return presets.flatMap((item) =>
      typeof item === "string" ? ready.filter((preset) => preset.id === item) : [item],
    )
  }, [presets, lang, calendar.today])

  const context: RangeContextValue = {
    range,
    setRange,
    calendar: { ...calendar, lang },
    presets: resolved,
    format,
    placeholder: placeholder ?? (lang === "ne" ? "मिति दायरा छान्नुहोस्" : "Pick a date range"),
    close: () => setOpen(false),
    closeOnSelect,
    startName,
    endName,
  }

  return (
    <RangeContext.Provider value={context}>
      <Popover open={isOpen} onOpenChange={(next) => setOpen(next)}>
        {children ?? (
          <>
            <NepaliDateRangePickerTrigger />
            <NepaliDateRangePickerContent />
            <NepaliDateRangePickerHidden />
          </>
        )}
      </Popover>
    </RangeContext.Provider>
  )
}

type TriggerState = { value: BsDateRange | null; label: string | null }

/** Opens the picker. Shows "from – to" in `format`, or the placeholder. */
export function NepaliDateRangePickerTrigger({
  children,
  ...props
}: Omit<React.ComponentProps<typeof PopoverTrigger>, "children"> & {
  children?: React.ReactNode | ((state: TriggerState) => React.ReactNode)
}) {
  const picker = useRange("NepaliDateRangePickerTrigger")
  const { lang = "ne", digits } = picker.calendar
  const write = (date: Date) => formatBs(date, picker.format, { lang, digits: digits ?? lang })
  const label = picker.range ? `${write(picker.range.from)} – ${write(picker.range.to)}` : null
  const content =
    typeof children === "function"
      ? children({ value: picker.range, label })
      : (children ?? label ?? picker.placeholder)
  return (
    <PopoverTrigger
      data-nepali-date-range-picker-trigger=""
      data-placeholder={picker.range ? undefined : ""}
      {...props}
    >
      {content}
    </PopoverTrigger>
  )
}

type ContentProps = Omit<React.ComponentProps<typeof PopoverContent>, "children"> & {
  /** Your own layout inside the popover. Default: the presets, then the calendar. */
  children?: React.ReactNode
}

/** The popover. Holds the presets and the calendar, or your own layout of them. */
export function NepaliDateRangePickerContent({ children, ...props }: ContentProps) {
  useRange("NepaliDateRangePickerContent")
  return (
    <PopoverContent data-nepali-date-range-picker-content="" {...props}>
      {children ?? (
        <>
          <NepaliDateRangePickerPresets />
          <NepaliDateRangePickerCalendar />
        </>
      )}
    </PopoverContent>
  )
}

/**
 * The range calendar, wired to the picker. Pass `render` to use your own calendar component, such
 * as a styled one: it gets every prop to spread onto a `BsCalendar`.
 */
export function NepaliDateRangePickerCalendar({
  render,
  ...calendarProps
}: Omit<BsCalendarProps, "mode" | "range" | "defaultRange" | "onRangeChange" | "render"> & {
  render?: (props: BsCalendarProps) => React.ReactNode
}) {
  const picker = useRange("NepaliDateRangePickerCalendar")
  const calendar: BsCalendarProps = {
    ...picker.calendar,
    ...(picker.range ? { defaultMonth: monthOf(picker.range.from) } : {}),
    ...calendarProps,
    mode: "range",
    range: picker.range,
    onRangeChange: (next, details) => {
      picker.setRange(next)
      if (picker.closeOnSelect && next && details.reason === "item-press") picker.close()
    },
  }
  return <>{render ? render(calendar) : <BsCalendar {...calendar} />}</>
}

function monthOf(date: Date): string {
  return formatBs(date, "YYYY-MM", { lang: "en" })
}

type PresetState = { preset: RangePreset; selected: boolean }

/**
 * The preset buttons. Children can be a function of each preset, like
 * `(preset) => <NepaliDateRangePickerPreset preset={preset} className="…" />`.
 */
export function NepaliDateRangePickerPresets({
  children,
  ...props
}: Omit<PartProps<"div", { presets: RangePreset[] }>, "children"> & {
  children?: (preset: RangePreset) => React.ReactNode
}) {
  const picker = useRange("NepaliDateRangePickerPresets")
  if (picker.presets.length === 0) return null
  return Part({
    tag: "div",
    slot: "nepali-date-range-presets",
    state: { presets: picker.presets },
    attrs: { role: "group", "aria-label": picker.calendar.lang === "en" ? "Presets" : "छिटो छनोट" },
    props: {
      ...props,
      children: picker.presets.map((preset) => (
        <React.Fragment key={preset.id}>
          {children ? children(preset) : <NepaliDateRangePickerPreset preset={preset} />}
        </React.Fragment>
      )),
    },
  })
}

/** One preset: picks its range and closes the popover. `data-selected` while it matches the value. */
export function NepaliDateRangePickerPreset({
  preset,
  children,
  onClick,
  ...props
}: PartProps<"button", PresetState> & { preset: RangePreset }) {
  const picker = useRange("NepaliDateRangePickerPreset")
  const selected =
    !!picker.range &&
    toIsoDate(picker.range.from) === toIsoDate(preset.range.from) &&
    toIsoDate(picker.range.to) === toIsoDate(preset.range.to)
  return Part({
    tag: "button",
    slot: "nepali-date-range-preset",
    state: { preset, selected },
    attrs: {
      type: "button",
      "aria-pressed": String(selected),
      "data-selected": selected ? "" : undefined,
      onClick: (event: React.MouseEvent<HTMLButtonElement>) => {
        onClick?.(event)
        if (event.defaultPrevented) return
        picker.setRange(preset.range)
        if (picker.closeOnSelect) picker.close()
      },
    },
    props: { ...props, children: children ?? preset.label },
  })
}

/** Hidden inputs for the ends, as AD `"YYYY-MM-DD"`, under `startName` and `endName`. */
export function NepaliDateRangePickerHidden() {
  const picker = useRange("NepaliDateRangePickerHidden")
  return (
    <>
      {picker.startName ? (
        <input
          type="hidden"
          name={picker.startName}
          value={picker.range ? toIsoDate(picker.range.from) : ""}
        />
      ) : null}
      {picker.endName ? (
        <input
          type="hidden"
          name={picker.endName}
          value={picker.range ? toIsoDate(picker.range.to) : ""}
        />
      ) : null}
    </>
  )
}
