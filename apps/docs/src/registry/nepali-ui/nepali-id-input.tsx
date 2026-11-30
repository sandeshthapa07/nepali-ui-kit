"use client"

import {
  type NepaliIdInputProps,
  NepaliIdInput as NepaliIdInputRoot,
} from "@nepali-ui/react/id-input"
import { cn } from "@/lib/utils"

/**
 * A styled field for PAN, VAT, citizenship, NID or passport numbers. Pick one with `kind`.
 * It's your file now.
 */
export function NepaliIdInput({ className, ...props }: NepaliIdInputProps) {
  return (
    <NepaliIdInputRoot
      className={cn(
        "h-9 w-full min-w-0 rounded-md border bg-background px-3 text-sm tracking-wide tabular-nums shadow-xs outline-none",
        "placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring",
        "aria-invalid:border-destructive data-valid:border-green-600",
        className as string | undefined,
      )}
      {...props}
    />
  )
}
