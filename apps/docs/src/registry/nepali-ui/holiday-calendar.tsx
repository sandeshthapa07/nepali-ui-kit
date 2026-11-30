"use client"

import {
  BsCalendar,
  BsCalendarDay,
  BsCalendarEvents,
  BsCalendarGrid,
  BsCalendarHeading,
  BsCalendarNext,
  BsCalendarPrevious,
  type BsCalendarProps,
  BsCalendarWeekday,
  BsCalendarWeekdays,
  BsCalendarWeeks,
} from "@nepali-ui/react/bs-calendar"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { NEPAL_HOLIDAYS } from "nepali-day-picker/holidays"
import { cn } from "@/lib/utils"

export type HolidayCalendarProps = BsCalendarProps & {
  /** Adds Nepal's public holidays to `events`. Default `true`. */
  publicHolidays?: boolean
}

/**
 * A wall-calendar view: a large BS month with AD dates in each day, the AD months in the heading,
 * and the month's holidays and events listed below. It's your file now.
 */
export function HolidayCalendar({
  className,
  events = [],
  publicHolidays = true,
  ...props
}: HolidayCalendarProps) {
  const all = publicHolidays ? [...NEPAL_HOLIDAYS, ...events] : events
  return (
    <BsCalendar
      className={cn(
        "inline-block rounded-xl border bg-background p-4 text-foreground",
        className as string | undefined,
      )}
      events={all}
      fixedWeeks
      {...props}
    >
      <div className="mb-3 flex items-center justify-between gap-3">
        <BsCalendarPrevious className="inline-grid size-9 cursor-pointer place-items-center rounded-md border hover:bg-accent data-disabled:opacity-40">
          <ChevronLeftIcon className="size-4" aria-hidden="true" />
        </BsCalendarPrevious>
        <BsCalendarHeading className="text-center">
          {(state) => (
            <>
              <span className="block text-lg font-semibold">{state.label}</span>
              <span className="block text-xs text-muted-foreground">{state.adLabel}</span>
            </>
          )}
        </BsCalendarHeading>
        <BsCalendarNext className="inline-grid size-9 cursor-pointer place-items-center rounded-md border hover:bg-accent data-disabled:opacity-40">
          <ChevronRightIcon className="size-4" aria-hidden="true" />
        </BsCalendarNext>
      </div>
      <BsCalendarGrid className="w-full border-collapse">
        <BsCalendarWeekdays>
          {(index) => (
            <BsCalendarWeekday
              index={index}
              className="pb-2 text-xs font-medium text-muted-foreground data-saturday:text-(--np-holiday)"
            />
          )}
        </BsCalendarWeekdays>
        <BsCalendarWeeks>
          {(cell) => (
            <BsCalendarDay
              value={cell.key}
              className={(day) =>
                cn(
                  "relative h-14 w-12 cursor-pointer rounded-md border border-transparent p-1 align-top outline-none",
                  "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
                  (day.saturday || day.holiday) && "text-(--np-holiday)",
                  day.holiday && "bg-(--np-holiday)/8",
                  day.today && "border-primary font-bold",
                  day.outside && "opacity-40",
                  day.selected && "bg-primary text-primary-foreground hover:bg-primary",
                )
              }
            >
              {(day) => (
                <span className="flex h-full flex-col justify-between">
                  <span className="text-base leading-none">{day.label}</span>
                  <span className="self-end text-[0.625rem] opacity-60">{day.adLabel}</span>
                  {day.events.length > 0 && !day.holiday && (
                    <span className="absolute top-1 right-1 size-1.5 rounded-full bg-current" />
                  )}
                </span>
              )}
            </BsCalendarDay>
          )}
        </BsCalendarWeeks>
      </BsCalendarGrid>
      <BsCalendarEvents className="mt-3 space-y-1 border-t pt-3 text-sm data-empty:hidden" />
    </BsCalendar>
  )
}
