"use client"

import {
  PhoneInputField,
  PhoneInputHidden,
  PhoneInputOperator,
  PhoneInputPrefix,
  PhoneInput as PhoneInputRoot,
  type PhoneInputProps as RootProps,
} from "@nepali-ui/react/phone-input"
import { cn } from "@/lib/utils"

export type PhoneInputProps = RootProps & {
  /** Placeholder for the text field. */
  placeholder?: string
  /** `id` of the text field itself, for a `<label htmlFor>`. */
  inputId?: string
}

/**
 * A styled Nepali phone field: +977, the number, and the operator badge.
 * It's your file now: drop the badge, move the prefix, or change the colors.
 */
export function PhoneInput({ className, placeholder, inputId, ...props }: PhoneInputProps) {
  return (
    <PhoneInputRoot
      className={cn(
        "flex h-9 w-full items-center gap-2 rounded-md border bg-background px-3 text-sm shadow-xs",
        "focus-within:ring-2 focus-within:ring-ring",
        "data-invalid:border-destructive data-invalid:focus-within:ring-destructive/40",
        className,
      )}
      {...props}
    >
      <PhoneInputPrefix className="border-r pr-2 text-muted-foreground" />
      <PhoneInputField
        id={inputId}
        placeholder={placeholder}
        className="h-full min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted-foreground"
      />
      <PhoneInputOperator className="rounded-full bg-muted px-2 py-0.5 text-xs whitespace-nowrap text-muted-foreground" />
      <PhoneInputHidden />
    </PhoneInputRoot>
  )
}
