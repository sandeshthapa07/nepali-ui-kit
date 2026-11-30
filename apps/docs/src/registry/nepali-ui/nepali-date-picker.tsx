"use client"

import {
  NepaliDatePickerContent,
  NepaliDatePickerHidden,
  NepaliDatePicker as NepaliDatePickerRoot,
  NepaliDatePickerTrigger,
  type NepaliDatePickerProps as RootProps,
} from "@nepali-ui/react/date-picker"
import { CalendarIcon } from "lucide-react"
import { cn } from "@/lib/utils"
import { NepaliCalendar } from "./nepali-calendar"

export type NepaliDatePickerProps = Omit<RootProps, "children"> & {
  className?: string
  /** Shows the AD day under each BS day. */
  showAdDates?: boolean
}

/**
 * A styled BS date picker: a trigger button and a NepaliCalendar in a ui-sdk Popover.
 * It's your file now: restyle it, or add a footer with a Today button.
 */
export function NepaliDatePicker({ className, showAdDates, ...props }: NepaliDatePickerProps) {
  return (
    <NepaliDatePickerRoot {...props}>
      <NepaliDatePickerTrigger
        className={cn(
          "inline-flex h-9 min-w-52 cursor-pointer items-center gap-2 rounded-md border bg-background px-3 text-left text-sm shadow-xs",
          "hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          "data-placeholder:text-muted-foreground",
          className,
        )}
      >
        {({ label }) => (
          <>
            <CalendarIcon className="size-4 opacity-60" aria-hidden="true" />
            <span className="flex-1 truncate">
              {label ?? props.placeholder ?? (props.lang === "en" ? "Pick a date" : "मिति छान्नुहोस्")}
            </span>
          </>
        )}
      </NepaliDatePickerTrigger>
      <NepaliDatePickerContent
        className="m-0 border-0 bg-transparent p-0 py-1 transition-opacity data-ending-style:opacity-0 data-starting-style:opacity-0"
        renderCalendar={(calendar) => (
          <NepaliCalendar {...calendar} showAdDates={showAdDates} className="shadow-lg" />
        )}
      />
      <NepaliDatePickerHidden />
    </NepaliDatePickerRoot>
  )
}
