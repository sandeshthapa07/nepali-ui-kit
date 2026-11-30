"use client"

import {
  PaymentMethodOption,
  type PaymentMethodSelectProps,
  PaymentMethodSelect as PaymentMethodSelectRoot,
} from "@nepali-ui/react/checkout"
import { cn } from "@/lib/utils"

/**
 * Styled payment method cards: eSewa, Khalti, connectIPS, Fonepay, card, cash on delivery.
 * Pass `methods` with your own `icon`s; no brand logos ship with this file. It's your file now.
 */
export function PaymentMethodSelect({ className, ...props }: PaymentMethodSelectProps) {
  return (
    <PaymentMethodSelectRoot
      className={cn("grid gap-2 sm:grid-cols-2", className as string | undefined)}
      {...props}
    >
      {(methods) =>
        methods.map((method) => (
          <PaymentMethodOption
            key={method.id}
            method={method}
            className={cn(
              "flex cursor-pointer items-center gap-3 rounded-lg border bg-background p-3 text-sm",
              "has-data-checked:border-primary has-data-checked:ring-1 has-data-checked:ring-primary",
              "has-focus-visible:ring-2 has-focus-visible:ring-ring data-disabled:cursor-not-allowed data-disabled:opacity-50",
              "[&_[data-payment-method-radio]]:grid [&_[data-payment-method-radio]]:size-4 [&_[data-payment-method-radio]]:shrink-0 [&_[data-payment-method-radio]]:place-items-center [&_[data-payment-method-radio]]:rounded-full [&_[data-payment-method-radio]]:border",
              "[&_[data-slot=radio-indicator]]:size-2 [&_[data-slot=radio-indicator]]:rounded-full [&_[data-slot=radio-indicator]]:bg-primary",
              "[&_[data-slot=payment-method-text]]:flex [&_[data-slot=payment-method-text]]:flex-col",
              "[&_[data-slot=payment-method-label]]:font-medium [&_[data-slot=payment-method-description]]:text-xs [&_[data-slot=payment-method-description]]:text-muted-foreground",
              "[&_[data-slot=payment-method-icon]]:grid [&_[data-slot=payment-method-icon]]:size-8 [&_[data-slot=payment-method-icon]]:place-items-center",
            )}
          />
        ))
      }
    </PaymentMethodSelectRoot>
  )
}
