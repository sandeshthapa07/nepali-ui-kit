"use client"

import {
  NepaliDateRangePickerCalendar,
  NepaliDateRangePickerContent,
  NepaliDateRangePickerHidden,
  NepaliDateRangePickerPreset,
  NepaliDateRangePickerPresets,
  NepaliDateRangePicker as NepaliDateRangePickerRoot,
  NepaliDateRangePickerTrigger,
  type NepaliDateRangePickerProps as RootProps,
} from "@nepali-ui/react/date-range-picker"
import { CalendarRangeIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { NepaliCalendar } from "./nepali-calendar"

export type NepaliDateRangePickerProps = Omit<RootProps, "children"> & {
  className?: string
  showAdDates?: boolean
}

/**
 * A styled BS range picker: presets (this month, this fiscal year…) beside a range calendar.
 * It's your file now: drop the presets, add two months side by side, or restyle anything.
 */
export function NepaliDateRangePicker({
  className,
  showAdDates,
  ...props
}: NepaliDateRangePickerProps) {
  return (
    <NepaliDateRangePickerRoot {...props}>
      <NepaliDateRangePickerTrigger
        className={cn(
          "inline-flex h-9 min-w-64 cursor-pointer items-center gap-2 rounded-md border bg-background px-3 text-left text-sm shadow-xs",
          "hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "data-placeholder:text-muted-foreground",
          className,
        )}
      >
        {({ label }) => (
          <>
            <CalendarRangeIcon className="size-4 opacity-60" aria-hidden="true" />
            <span className="flex-1 truncate">
              {label ??
                props.placeholder ??
                (props.lang === "en" ? "Pick a date range" : "मिति दायरा छान्नुहोस्")}
            </span>
          </>
        )}
      </NepaliDateRangePickerTrigger>
      <NepaliDateRangePickerContent className="m-0 flex gap-2 rounded-xl border bg-background p-2 shadow-lg transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0">
        <NepaliDateRangePickerPresets className="flex min-w-36 flex-col gap-0.5 border-e pe-2">
          {(preset) => (
            <NepaliDateRangePickerPreset
              preset={preset}
              className="cursor-pointer rounded-md px-2 py-1.5 text-start text-sm hover:bg-accent data-selected:bg-primary data-selected:text-primary-foreground"
            />
          )}
        </NepaliDateRangePickerPresets>
        <NepaliDateRangePickerCalendar
          render={(calendar) => (
            <NepaliCalendar
              {...calendar}
              showAdDates={showAdDates}
              className="border-0 p-1 shadow-none"
            />
          )}
        />
      </NepaliDateRangePickerContent>
      <NepaliDateRangePickerHidden />
    </NepaliDateRangePickerRoot>
  )
}
