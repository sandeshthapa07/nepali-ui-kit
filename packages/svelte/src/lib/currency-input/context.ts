import type { Lang } from "@nepali-ui/core"
import { getContext, setContext } from "svelte"

/** What the currency parts' snippets receive. */
export type CurrencyState = {
  value: number | null
  text: string
  invalid: boolean
  filled: boolean
}

export interface CurrencyContext {
  readonly state: CurrencyState
  readonly lang: Lang
  readonly digits: Lang
  readonly symbol: string
  readonly name: string | undefined
  readonly disabled: boolean
  readonly readOnly: boolean
  readonly required: boolean
  /** Takes the field's text after an edit; returns where the caret goes, or `null`. */
  setText(text: string, caret: number | null): { text: string; caret: number | null }
  /** Writes the amount back in full on blur. */
  finish(): void
}

const KEY = Symbol("npr-currency-input")

export function provideCurrency(context: CurrencyContext): void {
  setContext(KEY, context)
}

export function useCurrency(part: string): CurrencyContext {
  const context = getContext<CurrencyContext | undefined>(KEY)
  if (!context) throw new Error(`${part} must be used inside <NPRCurrencyInput>.`)
  return context
}
