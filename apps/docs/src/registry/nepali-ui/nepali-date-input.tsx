"use client"

import {
  type NepaliDateInputProps,
  NepaliDateInput as NepaliDateInputRoot,
} from "@nepali-ui/react/date-input"
import { cn } from "@/lib/utils"

/**
 * A styled BS date text field: `20820112` becomes `2082-01-12` as you type, and the value is a
 * plain Date. It's your file now.
 */
export function NepaliDateInput({ className, ...props }: NepaliDateInputProps) {
  return (
    <NepaliDateInputRoot
      className={cn(
        "h-9 w-full min-w-0 rounded-md border bg-background px-3 text-sm tabular-nums shadow-xs outline-none",
        "placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring",
        "aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive/40",
        "disabled:cursor-not-allowed disabled:opacity-50",
        className as string | undefined,
      )}
      {...props}
    />
  )
}
