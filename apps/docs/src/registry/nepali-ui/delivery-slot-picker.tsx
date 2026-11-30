"use client"

import {
  DeliveryDays,
  DeliveryOption,
  type DeliverySlotPickerProps,
  DeliverySlotPicker as DeliverySlotPickerRoot,
  DeliverySlots,
} from "@nepali-ui/react/checkout"
import { cn } from "@/lib/utils"

const option = cn(
  "min-h-10 cursor-pointer rounded-md border bg-background px-2 py-1.5 text-sm outline-none",
  "hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring",
  "data-disabled:cursor-not-allowed data-disabled:opacity-40 data-disabled:hover:bg-background",
  "data-selected:border-primary data-selected:bg-primary data-selected:text-primary-foreground",
)

/**
 * Styled delivery day and time slot. Saturdays and holidays (pass `events`) are skipped by default.
 * It's your file now.
 */
export function DeliverySlotPicker({ className, ...props }: DeliverySlotPickerProps) {
  return (
    <DeliverySlotPickerRoot
      className={cn("flex flex-col gap-3", className as string | undefined)}
      {...props}
    >
      <DeliveryDays
        className="grid grid-cols-2 gap-2 sm:grid-cols-4"
        renderOption={(item) => <DeliveryOption value={item.value} className={option} />}
      />
      <DeliverySlots
        className="grid grid-cols-3 gap-2"
        renderOption={(item) => <DeliveryOption value={item.value} className={option} />}
      />
    </DeliverySlotPickerRoot>
  )
}
