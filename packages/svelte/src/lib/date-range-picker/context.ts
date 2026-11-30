import type { Pattern, RangePreset } from "@nepali-ui/core"
import type { BsCalendarOptions, BsDateRange } from "@nepali-ui/primitives"
import { getContext, setContext } from "svelte"

/** The calendar settings a range picker passes to its calendar. */
export type RangeCalendarSettings = Omit<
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

export interface RangeContext {
  readonly range: BsDateRange | null
  setRange(range: BsDateRange | null): void
  readonly calendar: RangeCalendarSettings
  readonly presets: RangePreset[]
  readonly format: Pattern
  readonly placeholder: string
  readonly closeOnSelect: boolean
  readonly startName: string | undefined
  readonly endName: string | undefined
  close(): void
}

const KEY = Symbol("nepali-date-range-picker")

export function provideRange(context: RangeContext): void {
  setContext(KEY, context)
}

export function useRange(part: string): RangeContext {
  const context = getContext<RangeContext | undefined>(KEY)
  if (!context) throw new Error(`${part} must be used inside <NepaliDateRangePicker>.`)
  return context
}
