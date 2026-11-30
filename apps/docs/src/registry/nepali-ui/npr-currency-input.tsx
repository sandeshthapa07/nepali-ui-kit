"use client"

import {
  NPRCurrencyInputField,
  NPRCurrencyInputHidden,
  NPRCurrencyInput as NPRCurrencyInputRoot,
  NPRCurrencyInputSymbol,
  NPRCurrencyInputWords,
  type NPRCurrencyInputProps as RootProps,
} from "@nepali-ui/react/currency-input"
import { cn } from "@/lib/utils"

export type NPRCurrencyInputProps = RootProps & {
  /** Shows the amount in words under the field. Default `true`. */
  showWords?: boolean
  placeholder?: string
}

/**
 * A styled rupee field: grouped in lakhs and crores as you type (1,50,000), with the amount in
 * words below. It's your file now.
 */
export function NPRCurrencyInput({
  className,
  showWords = true,
  placeholder,
  ...props
}: NPRCurrencyInputProps) {
  return (
    <NPRCurrencyInputRoot
      className={cn("group flex w-full flex-col gap-1", className as string | undefined)}
      {...props}
    >
      <div
        className={cn(
          "flex h-9 items-center gap-2 rounded-md border bg-background px-3 text-sm shadow-xs",
          "focus-within:ring-2 focus-within:ring-ring",
          "group-data-invalid:border-destructive group-data-invalid:focus-within:ring-destructive/40",
        )}
      >
        <NPRCurrencyInputSymbol className="text-muted-foreground" />
        <NPRCurrencyInputField
          placeholder={placeholder}
          className="h-full min-w-0 flex-1 bg-transparent text-end tabular-nums outline-none placeholder:text-muted-foreground"
        />
      </div>
      {showWords && <NPRCurrencyInputWords className="min-h-4 text-xs text-muted-foreground" />}
      <NPRCurrencyInputHidden />
    </NPRCurrencyInputRoot>
  )
}
