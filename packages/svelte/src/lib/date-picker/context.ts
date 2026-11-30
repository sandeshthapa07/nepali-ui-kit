import type { Pattern } from "@nepali-ui/core"
import type { BsCalendarOptions } from "@nepali-ui/primitives"
import { getContext, setContext } from "svelte"

/** The calendar settings a date picker passes to its calendar. */
export type DatePickerCalendarSettings = Omit<
  BsCalendarOptions,
  "value" | "defaultValue" | "onValueChange" | "month" | "defaultMonth" | "onMonthChange"
>

export interface DatePickerContext {
  readonly value: Date | null
  setValue(value: Date | null): void
  readonly calendar: DatePickerCalendarSettings
  readonly format: Pattern
  readonly placeholder: string
  readonly name: string | undefined
  readonly closeOnSelect: boolean
  close(): void
}

const KEY = Symbol("nepali-date-picker")

export function provideDatePicker(context: DatePickerContext): void {
  setContext(KEY, context)
}

export function useDatePicker(part: string): DatePickerContext {
  const context = getContext<DatePickerContext | undefined>(KEY)
  if (!context) throw new Error(`${part} must be used inside <NepaliDatePicker>.`)
  return context
}
