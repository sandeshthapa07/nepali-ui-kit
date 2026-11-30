import type { DeliverySlotValue, PaymentMethodInfo, PeriodOption } from "@nepali-ui/primitives"
import { getContext, type Snippet, setContext } from "svelte"

// Payment methods

/** A way to pay. Bring your own `icon` snippet: this package ships no payment brands' logos. */
export interface PaymentMethod extends PaymentMethodInfo {
  icon?: Snippet
}

const METHODS = Symbol("payment-method-select")

export function provideMethods(methods: { readonly list: readonly PaymentMethod[] }): void {
  setContext(METHODS, methods)
}

export function useMethods(part: string): { readonly list: readonly PaymentMethod[] } {
  const context = getContext<{ readonly list: readonly PaymentMethod[] } | undefined>(METHODS)
  if (!context) throw new Error(`${part} must be used inside <PaymentMethodSelect>.`)
  return context
}

// Delivery slots

export interface DeliverySlotContext {
  readonly dayOptions: PeriodOption[]
  readonly slotOptions: PeriodOption[]
  readonly value: DeliverySlotValue | null
  pickDay(key: string | null): void
  pickSlot(key: string | null): void
  readonly labels: { days: string; slots: string }
}

const SLOTS = Symbol("delivery-slot-picker")

export function provideSlots(context: DeliverySlotContext): void {
  setContext(SLOTS, context)
}

export function useSlots(part: string): DeliverySlotContext {
  const context = getContext<DeliverySlotContext | undefined>(SLOTS)
  if (!context) throw new Error(`${part} must be used inside <DeliverySlotPicker>.`)
  return context
}
