import type { PhoneStatus } from "@nepali-ui/primitives"
import { getContext, setContext } from "svelte"

export interface PhoneContext {
  readonly value: string
  readonly status: PhoneStatus
  readonly disabled: boolean
  readonly readOnly: boolean
  readonly required: boolean
  setValue(value: string): void
}

const KEY = Symbol("phone-input")

export function providePhone(context: PhoneContext): void {
  setContext(KEY, context)
}

export function usePhone(part: string): PhoneContext {
  const context = getContext<PhoneContext | undefined>(KEY)
  if (!context) throw new Error(`${part} must be used inside <PhoneInput>.`)
  return context
}
