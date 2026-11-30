"use client"

import {
  amountInWords,
  formatAmountInput,
  formatNpr,
  type Grouping,
  type Lang,
  parseAmount,
} from "@nepali-ui/core"
import { Input } from "@ui-sdk/react/input"
import type { PartProps } from "@ui-sdk/react/primitive"
import * as React from "react"
import { Part, useControllable } from "../internal"
import { useNepaliUI } from "../provider"

type CurrencyState = {
  value: number | null
  text: string
  invalid: boolean
  filled: boolean
}

type CurrencyContextValue = CurrencyState & {
  setText: (text: string, caret: number | null, el: HTMLInputElement | null) => void
  finish: () => void
  lang: Lang
  digits: Lang
  symbol: string
  name: string | undefined
  disabled: boolean
  readOnly: boolean
  required: boolean
}

const CurrencyContext = React.createContext<CurrencyContextValue | null>(null)

function useCurrency(part: string): CurrencyContextValue {
  const context = React.useContext(CurrencyContext)
  if (!context) throw new Error(`${part} must be used inside <NPRCurrencyInput>.`)
  return context
}

export type NPRCurrencyInputProps = Omit<
  PartProps<"div", CurrencyState>,
  "defaultValue" | "onChange"
> & {
  /** The amount, a number, or `null` while empty. Pass it to control the field. */
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  /** Default `"lakh"` (1,00,000). */
  grouping?: Grouping
  /** Most digits after the point. Default `2`. */
  decimals?: number
  min?: number
  max?: number
  /** Script of digits shown. Default: the provider's. */
  digits?: Lang
  /** Script of the amount in words. Default: the provider's. */
  lang?: Lang
  /** Written before the field. Default `"रु"` in Nepali, `"Rs."` in English. */
  symbol?: string
  /** Submits the amount as a plain number (`150000.5`) under this name, through a hidden input. */
  name?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
}

/**
 * An amount of Nepali rupees, grouped in lakhs and crores as it's typed, with Nepali or English
 * digits, and its value in words. Without children it renders the symbol, the field, the words
 * and a hidden input when `name` is set.
 *
 * ```tsx
 * <NPRCurrencyInput name="amount" onValueChange={setAmount} />
 * ```
 */
export function NPRCurrencyInput({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  grouping = "lakh",
  decimals = 2,
  min,
  max,
  digits,
  lang,
  symbol,
  name,
  disabled = false,
  readOnly = false,
  required = false,
  children,
  ...props
}: NPRCurrencyInputProps) {
  const settings = useNepaliUI()
  const script = digits ?? settings.digits
  const words = lang ?? settings.lang
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange)
  const show = React.useCallback(
    (amount: number | null) =>
      amount === null
        ? ""
        : formatAmountInput(String(amount), { grouping, decimals, digits: script }),
    [grouping, decimals, script],
  )
  const [text, setTextState] = React.useState(() => show(value))
  const caret = React.useRef<{ el: HTMLInputElement; digits: number } | null>(null)

  // A value from outside replaces the text unless the text already reads as it.
  React.useEffect(() => {
    setTextState((current) => (parseAmount(current) === value ? current : show(value)))
  }, [value, show])

  // Put the caret back after the same number of digits it followed before grouping changed.
  React.useLayoutEffect(() => {
    const pending = caret.current
    if (!pending) return
    caret.current = null
    let seen = 0
    let index = 0
    while (index < text.length && seen < pending.digits) {
      if (/[\d०-९.]/.test(text[index] ?? "")) seen++
      index++
    }
    if (pending.el.ownerDocument.activeElement === pending.el)
      pending.el.setSelectionRange(index, index)
  }, [text])

  const amount = parseAmount(text)
  const invalid =
    amount !== null && ((min !== undefined && amount < min) || (max !== undefined && amount > max))

  const setText = (next: string, at: number | null, el: HTMLInputElement | null) => {
    const formatted = formatAmountInput(next, { grouping, decimals, digits: script })
    if (el && at !== null) {
      caret.current = { el, digits: (next.slice(0, at).match(/[\d०-९.]/g) ?? []).length }
    }
    setTextState(formatted)
    const parsed = parseAmount(formatted)
    if (parsed !== value) setValue(parsed)
  }

  const context: CurrencyContextValue = {
    value,
    text,
    invalid,
    filled: text !== "",
    setText,
    finish: () => setTextState(show(parseAmount(text))),
    lang: words,
    digits: script,
    symbol: symbol ?? (words === "ne" ? "रु" : "Rs."),
    name,
    disabled,
    readOnly,
    required,
  }

  const content =
    children === undefined ? (
      <>
        <NPRCurrencyInputSymbol />
        <NPRCurrencyInputField />
        <NPRCurrencyInputHidden />
      </>
    ) : (
      children
    )

  return (
    <CurrencyContext.Provider value={context}>
      {Part({
        tag: "div",
        slot: "npr-currency-input",
        state: { value, text, invalid, filled: text !== "" },
        attrs: {
          "data-invalid": invalid ? "" : undefined,
          "data-filled": text !== "" ? "" : undefined,
        },
        props: { ...props, children: content },
      })}
    </CurrencyContext.Provider>
  )
}

/** The currency symbol before the field. */
export function NPRCurrencyInputSymbol({ children, ...props }: PartProps<"span", CurrencyState>) {
  const currency = useCurrency("NPRCurrencyInputSymbol")
  return Part({
    tag: "span",
    slot: "npr-currency-input-symbol",
    state: currency,
    attrs: { "aria-hidden": "true" },
    props: { ...props, children: children ?? currency.symbol },
  })
}

/** The text field, a ui-sdk `Input` with a decimal keypad on phones. */
export function NPRCurrencyInputField({
  onBlur,
  ...props
}: Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onValueChange">) {
  const currency = useCurrency("NPRCurrencyInputField")
  return (
    <Input
      inputMode="decimal"
      autoComplete="off"
      placeholder={currency.digits === "ne" ? "०" : "0"}
      aria-invalid={currency.invalid ? true : undefined}
      disabled={currency.disabled}
      readOnly={currency.readOnly}
      required={currency.required}
      {...props}
      value={currency.text}
      onValueChange={(next, details) => {
        const el = (details.event?.target as HTMLInputElement | undefined) ?? null
        currency.setText(next, el?.selectionStart ?? null, el)
      }}
      onBlur={(event) => {
        currency.finish()
        onBlur?.(event)
      }}
    />
  )
}

/** The amount in words, such as "एक लाख पचास हजार रुपैयाँ मात्र". Empty while the field is. */
export function NPRCurrencyInputWords({ children, ...props }: PartProps<"span", CurrencyState>) {
  const currency = useCurrency("NPRCurrencyInputWords")
  let text = ""
  if (currency.value !== null && currency.value >= 0) {
    try {
      text = amountInWords(currency.value, { lang: currency.lang })
    } catch {
      text = ""
    }
  }
  return Part({
    tag: "span",
    slot: "npr-currency-input-words",
    state: currency,
    attrs: { "aria-live": "polite" },
    props: { ...props, children: children ?? text },
  })
}

/** Submits the amount as a plain number under the field's `name`. */
export function NPRCurrencyInputHidden() {
  const currency = useCurrency("NPRCurrencyInputHidden")
  if (!currency.name) return null
  return (
    <input
      type="hidden"
      name={currency.name}
      value={currency.value === null ? "" : String(currency.value)}
    />
  )
}

/** Formats an amount for display outside a field: `<NPRAmount value={150000} />` → रु १,५०,०००. */
export function NPRAmount({
  value,
  digits,
  symbol,
  decimals = 2,
  trimZeroDecimals = true,
  grouping = "lakh",
  ...props
}: Omit<PartProps<"span", { value: number }>, "children"> & {
  value: number
  digits?: Lang
  symbol?: string
  decimals?: number
  trimZeroDecimals?: boolean
  grouping?: Grouping
}) {
  const settings = useNepaliUI()
  const script = digits ?? settings.digits
  const text = formatNpr(value, {
    digits: script,
    symbol: symbol ?? (settings.lang === "ne" ? "रु" : "Rs."),
    decimals,
    trimZeroDecimals,
    grouping,
  })
  return Part({
    tag: "span",
    slot: "npr-amount",
    state: { value },
    props: { ...props, children: text },
  })
}

/**
 * An amount of rupees in words, for invoices and cheques: `<AmountInWords value={1500.5} />` →
 * "एक हजार पाँच सय रुपैयाँ पचास पैसा मात्र". Empty for negative or invalid amounts.
 */
export function AmountInWords({
  value,
  lang,
  only = true,
  numberWords,
  ...props
}: Omit<PartProps<"span", { value: number; text: string }>, "children"> & {
  value: number
  lang?: Lang
  /** Ends with "Only" / "मात्र". Default `true`. */
  only?: boolean
  /** Your own Nepali words for 0–99. */
  numberWords?: readonly string[]
}) {
  const settings = useNepaliUI()
  let text = ""
  try {
    text = amountInWords(value, {
      lang: lang ?? settings.lang,
      only,
      ...(numberWords ? { numberWords } : {}),
    })
  } catch {
    text = ""
  }
  return Part({
    tag: "span",
    slot: "amount-in-words",
    state: { value, text },
    props: { ...props, children: text },
  })
}
