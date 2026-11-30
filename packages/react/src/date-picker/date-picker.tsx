"use client"

import { formatBs, type Pattern, toIsoDate } from "@nepali-ui/core"
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/react/popover"
import * as React from "react"
import { BsCalendar, type BsCalendarProps } from "../bs-calendar/bs-calendar"
import type { BsCalendarOptions } from "../bs-calendar/primitive"
import { useNepaliUI } from "../provider"

type CalendarSettings = Omit<
  BsCalendarOptions,
  "value" | "defaultValue" | "onValueChange" | "month" | "defaultMonth" | "onMonthChange"
>

type DatePickerContextValue = {
  value: Date | null
  setValue: (value: Date | null) => void
  calendar: CalendarSettings
  format: Pattern
  placeholder: string
  name: string | undefined
  close: () => void
  closeOnSelect: boolean
}

const DatePickerContext = React.createContext<DatePickerContextValue | null>(null)

function useDatePicker(part: string): DatePickerContextValue {
  const context = React.useContext(DatePickerContext)
  if (!context) throw new Error(`${part} must be used inside <NepaliDatePicker>.`)
  return context
}

export type NepaliDatePickerProps = CalendarSettings & {
  /** The picked day, a plain `Date`. Pass it to control the picker. */
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (value: Date | null) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** How the trigger writes the day: a nepali-day-picker pattern or preset. Default `"long"` (१२ बैशाख २०८२). */
  format?: Pattern
  /** Shown in the trigger before a day is picked. */
  placeholder?: string
  /** Submits the day as AD `"YYYY-MM-DD"` under this name, through a hidden input. */
  name?: string
  /** Close the popover once a day is picked. Default `true`. */
  closeOnSelect?: boolean
  /** Your own layout of `NepaliDatePickerTrigger`, `NepaliDatePickerContent` and the rest. */
  children?: React.ReactNode
}

/**
 * A button that opens a BS calendar in a ui-sdk Popover. Without children it renders the trigger,
 * the popover and a hidden input when `name` is set.
 *
 * ```tsx
 * <NepaliDatePicker name="dob" value={dob} onValueChange={setDob} max={new Date()} />
 * ```
 */
export function NepaliDatePicker({
  value,
  defaultValue = null,
  onValueChange,
  open,
  defaultOpen,
  onOpenChange,
  format = "long",
  placeholder,
  name,
  closeOnSelect = true,
  children,
  ...calendar
}: NepaliDatePickerProps) {
  const settings = useNepaliUI()
  const lang = calendar.lang ?? settings.lang
  const [inner, setInner] = React.useState<Date | null>(defaultValue)
  const [innerOpen, setInnerOpen] = React.useState(defaultOpen ?? false)
  const current = value === undefined ? inner : value
  const isOpen = open ?? innerOpen

  const onValueChangeRef = React.useRef(onValueChange)
  const onOpenChangeRef = React.useRef(onOpenChange)
  onValueChangeRef.current = onValueChange
  onOpenChangeRef.current = onOpenChange
  const valueControlled = value !== undefined
  const openControlled = open !== undefined

  const setOpen = React.useCallback(
    (next: boolean) => {
      onOpenChangeRef.current?.(next)
      if (!openControlled) setInnerOpen(next)
    },
    [openControlled],
  )
  const setValue = React.useCallback(
    (next: Date | null) => {
      onValueChangeRef.current?.(next)
      if (!valueControlled) setInner(next)
    },
    [valueControlled],
  )

  // A new object each render: the calendar settings are a fresh rest object anyway, and the
  // parts that read it render with the picker.
  const context: DatePickerContextValue = {
    value: current,
    setValue,
    calendar: { ...calendar, lang },
    format,
    placeholder: placeholder ?? (lang === "ne" ? "मिति छान्नुहोस्" : "Pick a date"),
    name,
    close: () => setOpen(false),
    closeOnSelect,
  }

  return (
    <DatePickerContext.Provider value={context}>
      <Popover open={isOpen} onOpenChange={(next) => setOpen(next)}>
        {children ?? (
          <>
            <NepaliDatePickerTrigger />
            <NepaliDatePickerContent />
            <NepaliDatePickerHidden />
          </>
        )}
      </Popover>
    </DatePickerContext.Provider>
  )
}

type TriggerProps = Omit<React.ComponentProps<typeof PopoverTrigger>, "children"> & {
  /** Content, or a function of the picked day and its formatted text. */
  children?:
    | React.ReactNode
    | ((state: { value: Date | null; label: string | null }) => React.ReactNode)
}

/** Opens the calendar. Shows the picked day in `format`, or the placeholder. */
export function NepaliDatePickerTrigger({ children, ...props }: TriggerProps) {
  const picker = useDatePicker("NepaliDatePickerTrigger")
  const { lang, digits } = picker.calendar
  const label = picker.value
    ? formatBs(picker.value, picker.format, { lang: lang ?? "ne", digits: digits ?? lang ?? "ne" })
    : null
  const content =
    typeof children === "function"
      ? children({ value: picker.value, label })
      : (children ?? label ?? picker.placeholder)
  return (
    <PopoverTrigger
      data-nepali-date-picker-trigger=""
      data-placeholder={picker.value ? undefined : ""}
      {...props}
    >
      {content}
    </PopoverTrigger>
  )
}

type ContentProps = Omit<React.ComponentProps<typeof PopoverContent>, "children"> & {
  /** Props for the calendar inside, such as `className` or your own parts as `children`. */
  calendarProps?: Omit<BsCalendarProps, "value" | "defaultValue" | "onValueChange">
  /**
   * Renders your own calendar, such as a styled one, in place of `BsCalendar`. It gets the
   * picker's settings, value and change handler: spread them onto a component that passes them
   * to `BsCalendar`.
   */
  renderCalendar?: (props: BsCalendarProps) => React.ReactNode
  children?: React.ReactNode
}

/** The popover with the calendar. Pass `children` to put more around the calendar, like a Today button. */
export function NepaliDatePickerContent({
  calendarProps,
  renderCalendar,
  children,
  ...props
}: ContentProps) {
  const picker = useDatePicker("NepaliDatePickerContent")
  const calendar: BsCalendarProps = {
    ...picker.calendar,
    ...calendarProps,
    value: picker.value,
    onValueChange: (next, details) => {
      picker.setValue(next)
      if (picker.closeOnSelect && next && details.reason === "item-press") picker.close()
    },
  }
  return (
    <PopoverContent data-nepali-date-picker-content="" {...props}>
      {renderCalendar ? renderCalendar(calendar) : <BsCalendar {...calendar} />}
      {children}
    </PopoverContent>
  )
}

/** Submits the picked day as AD `"YYYY-MM-DD"` under the picker's `name`. Renders nothing without one. */
export function NepaliDatePickerHidden(
  props: Omit<React.ComponentProps<"input">, "name" | "value" | "type">,
) {
  const picker = useDatePicker("NepaliDatePickerHidden")
  if (!picker.name) return null
  return (
    <input
      {...props}
      type="hidden"
      name={picker.name}
      value={picker.value ? toIsoDate(picker.value) : ""}
      data-slot="nepali-date-picker-hidden"
    />
  )
}
