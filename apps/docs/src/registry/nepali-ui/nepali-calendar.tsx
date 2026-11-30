"use client"

import {
  BsCalendar,
  BsCalendarDay,
  BsCalendarGrid,
  BsCalendarHeading,
  BsCalendarMonthSelect,
  BsCalendarNext,
  BsCalendarPrevious,
  type BsCalendarProps,
  BsCalendarWeekday,
  BsCalendarWeekdays,
  BsCalendarWeeks,
  BsCalendarYearSelect,
} from "@nepali-ui/react/bs-calendar"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"

export type NepaliCalendarProps = BsCalendarProps & {
  /** Shows the AD day under each BS day. */
  showAdDates?: boolean
}

/**
 * A styled Bikram Sambat calendar. It's your file now: change any class, move any part.
 * Every part is a headless @nepali-ui/react part, styled here with Tailwind data-* variants.
 */
export function NepaliCalendar({ className, showAdDates = false, ...props }: NepaliCalendarProps) {
  return (
    <BsCalendar
      className={cn(
        "inline-block rounded-xl border bg-background p-3 text-foreground shadow-xs",
        "data-disabled:opacity-60",
        className,
      )}
      {...props}
    >
      <div className="mb-3 flex items-center justify-between gap-2">
        <BsCalendarPrevious className="inline-grid size-8 cursor-pointer place-items-center rounded-md border hover:bg-accent data-disabled:cursor-default data-disabled:opacity-40">
          <ChevronLeftIcon className="size-4" aria-hidden="true" />
        </BsCalendarPrevious>
        <div className="flex gap-1">
          <BsCalendarMonthSelect className="h-8 rounded-md border bg-background px-1.5 text-sm font-medium" />
          <BsCalendarYearSelect className="h-8 rounded-md border bg-background px-1.5 text-sm font-medium" />
        </div>
        <BsCalendarNext className="inline-grid size-8 cursor-pointer place-items-center rounded-md border hover:bg-accent data-disabled:cursor-default data-disabled:opacity-40">
          <ChevronRightIcon className="size-4" aria-hidden="true" />
        </BsCalendarNext>
      </div>
      {showAdDates && (
        <BsCalendarHeading className="-mt-1 mb-2 text-center text-xs font-normal text-muted-foreground">
          {(state) => state.adLabel}
        </BsCalendarHeading>
      )}
      <BsCalendarGrid className="border-collapse">
        <BsCalendarWeekdays>
          {(index) => (
            <BsCalendarWeekday
              index={index}
              className="w-9 pb-1 text-xs font-medium text-muted-foreground data-saturday:text-(--np-holiday)"
            />
          )}
        </BsCalendarWeekdays>
        <BsCalendarWeeks>
          {(cell) => (
            <BsCalendarDay
              value={cell.key}
              className={(day) =>
                cn(
                  "relative size-9 cursor-pointer rounded-md p-0 text-center text-sm outline-none",
                  showAdDates && "h-11",
                  "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
                  "data-saturday:text-(--np-holiday) data-holiday:text-(--np-holiday)",
                  "data-today:font-bold data-today:ring-1 data-today:ring-primary data-today:ring-inset",
                  "data-outside:text-muted-foreground data-outside:opacity-50",
                  "data-disabled:cursor-not-allowed data-disabled:opacity-35 data-disabled:hover:bg-transparent",
                  "data-event:after:absolute data-event:after:bottom-1 data-event:after:left-1/2 data-event:after:size-1 data-event:after:-translate-x-1/2 data-event:after:rounded-full data-event:after:bg-current",
                  // A range's middle days get a tint; its ends and a single pick get the full color.
                  day.inRange
                    ? "rounded-none bg-primary/15 text-foreground hover:bg-primary/25"
                    : day.selected && "bg-primary text-primary-foreground hover:bg-primary",
                  day.rangeStart && !day.rangeEnd && "rounded-e-none",
                  day.rangeEnd && !day.rangeStart && "rounded-s-none",
                  day.preview && day.selected && "opacity-80",
                )
              }
            >
              {(day) => (
                <span className="flex flex-col items-center leading-none">
                  <span>{day.label}</span>
                  {showAdDates && (
                    <span className="mt-0.5 text-[0.625rem] opacity-60">{day.adLabel}</span>
                  )}
                </span>
              )}
            </BsCalendarDay>
          )}
        </BsCalendarWeeks>
      </BsCalendarGrid>
    </BsCalendar>
  )
}
