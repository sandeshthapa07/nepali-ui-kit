"use client"

import {
  type NepaliTextareaProps,
  NepaliTextarea as NepaliTextareaRoot,
  type NepaliTextInputProps,
  NepaliTextInput as NepaliTextInputRoot,
} from "@nepali-ui/react/text-input"
import { cn } from "@/lib/utils"

const field = cn(
  "w-full min-w-0 rounded-md border bg-background px-3 text-sm shadow-xs outline-none",
  "placeholder:text-muted-foreground focus-visible:ring-2 focus-visible:ring-ring",
  "not-data-roman:border-dashed",
)

/**
 * A styled field that writes Nepali from romanized typing: `namaste` → नमस्ते. Ctrl+Space switches
 * it off (the border turns dashed). It's your file now.
 */
export function NepaliTextInput({ className, ...props }: NepaliTextInputProps) {
  return (
    <NepaliTextInputRoot className={cn(field, "h-9", className as string | undefined)} {...props} />
  )
}

/** The same for longer text. */
export function NepaliTextarea({ className, ...props }: NepaliTextareaProps) {
  return (
    <NepaliTextareaRoot
      className={cn(field, "min-h-20 py-2", className as string | undefined)}
      {...props}
    />
  )
}
