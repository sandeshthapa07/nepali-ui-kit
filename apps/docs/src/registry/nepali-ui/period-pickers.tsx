"use client"

import {
  type BsMonthPickerProps,
  BsMonthPicker as BsMonthPickerRoot,
  type BsYearPickerProps,
  BsYearPicker as BsYearPickerRoot,
  type FiscalYearPickerProps,
  FiscalYearPicker as FiscalYearPickerRoot,
  PeriodGridOption,
  PeriodPickerGrid,
  PeriodPickerHeading,
  PeriodPickerNext,
  PeriodPickerPrevious,
} from "@nepali-ui/react/period-picker"
import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react"
import { cn } from "@/lib/utils"

const root = "inline-block rounded-xl border bg-background p-3 text-foreground shadow-xs"
const step =
  "inline-grid size-8 cursor-pointer place-items-center rounded-md border hover:bg-accent data-disabled:cursor-default data-disabled:opacity-40"
const option = cn(
  "h-9 cursor-pointer rounded-md px-2 text-sm outline-none",
  "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
  "data-current:ring-1 data-current:ring-primary data-current:ring-inset",
  "data-disabled:cursor-not-allowed data-disabled:opacity-35 data-disabled:hover:bg-transparent",
  "data-selected:bg-primary data-selected:text-primary-foreground data-selected:hover:bg-primary",
)

/** The layout all three pickers share: a header with paging, then a three-column grid. */
function Layout() {
  return (
    <>
      <div className="mb-2 flex items-center justify-between gap-2">
        <PeriodPickerPrevious className={step}>
          <ChevronLeftIcon className="size-4" aria-hidden="true" />
        </PeriodPickerPrevious>
        <PeriodPickerHeading className="text-sm font-semibold" />
        <PeriodPickerNext className={step}>
          <ChevronRightIcon className="size-4" aria-hidden="true" />
        </PeriodPickerNext>
      </div>
      <PeriodPickerGrid
        className="grid grid-cols-3 gap-1"
        renderOption={(item) => <PeriodGridOption value={item.value} className={option} />}
      />
    </>
  )
}

/** A styled BS month picker: Baisakh to Chaitra, a year at a time. It's your file now. */
export function BsMonthPicker({ className, ...props }: BsMonthPickerProps) {
  return (
    <BsMonthPickerRoot className={cn(root, "w-72", className as string | undefined)} {...props}>
      <Layout />
    </BsMonthPickerRoot>
  )
}

/** A styled BS year picker, twelve years a page. It's your file now. */
export function BsYearPicker({ className, ...props }: BsYearPickerProps) {
  return (
    <BsYearPickerRoot className={cn(root, "w-72", className as string | undefined)} {...props}>
      <Layout />
    </BsYearPickerRoot>
  )
}

/** A styled fiscal year picker (Shrawan–Asar), twelve years a page. It's your file now. */
export function FiscalYearPicker({ className, ...props }: FiscalYearPickerProps) {
  return (
    <FiscalYearPickerRoot className={cn(root, "w-80", className as string | undefined)} {...props}>
      <Layout />
    </FiscalYearPickerRoot>
  )
}
