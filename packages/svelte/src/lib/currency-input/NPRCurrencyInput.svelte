<!--
@component
An amount of Nepali rupees, grouped in lakhs and crores as it's typed, with Nepali or English
digits. Bind `value`, a number or `null` while empty. Without content it renders the symbol, the
field and a hidden input when `name` is set; add NPRCurrencyInputWords for the amount in words.
-->
<script lang="ts">
import { type Grouping, type Lang, parseAmount } from "@nepali-ui/core"
import { amountOutOfRange, editAmountInput, writeAmountInput } from "@nepali-ui/primitives"
import type { PartProps } from "@ui-sdk/svelte/primitive"
import { untrack } from "svelte"
import Plain from "../internal/Plain.svelte"
import { useNepaliUI } from "../provider.js"
import { type CurrencyState, provideCurrency } from "./context.js"
import NPRCurrencyInputField from "./NPRCurrencyInputField.svelte"
import NPRCurrencyInputHidden from "./NPRCurrencyInputHidden.svelte"
import NPRCurrencyInputSymbol from "./NPRCurrencyInputSymbol.svelte"

let {
  value = $bindable(),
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
  ...rest
}: PartProps<
  "div",
  CurrencyState,
  "value" | "defaultValue" | "min" | "max" | "lang" | "name" | "disabled" | "readonly" | "required"
> & {
  /** The amount, a number, or `null` while empty. Bind it to control the field. */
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
} = $props()

const settings = useNepaliUI()
const script = $derived(digits ?? settings.digits)
const words = $derived(lang ?? settings.lang)
// Starting values: read once, on purpose.
let inner = $state<number | null>(untrack(() => defaultValue))
const current = $derived(value === undefined ? inner : value)
const show = (amount: number | null) =>
  writeAmountInput(amount, { grouping, decimals, digits: script })
let text = $state(untrack(() => show(current)))

// A value from outside replaces the text unless the text already reads as it.
$effect.pre(() => {
  const amount = current
  const shown = show(amount)
  untrack(() => {
    if (parseAmount(text) !== amount) text = shown
  })
})

const invalid = $derived(amountOutOfRange(parseAmount(text), min, max))
const snapshot = $derived<CurrencyState>({
  value: current,
  text,
  invalid,
  filled: text !== "",
})

function setValue(next: number | null) {
  onValueChange?.(next)
  if (value === undefined) inner = next
  else value = next
}

provideCurrency({
  get state() {
    return snapshot
  },
  get lang() {
    return words
  },
  get digits() {
    return script
  },
  get symbol() {
    return symbol ?? (words === "ne" ? "रु" : "Rs.")
  },
  get name() {
    return name
  },
  get disabled() {
    return disabled
  },
  get readOnly() {
    return readOnly
  },
  get required() {
    return required
  },
  setText(next, caret) {
    const edit = editAmountInput(next, caret, { grouping, decimals, digits: script })
    text = edit.text
    if (edit.value !== current) setValue(edit.value)
    return { text: edit.text, caret: edit.caret }
  },
  finish() {
    text = show(parseAmount(text))
  },
})
</script>

{#snippet fallback()}
  <NPRCurrencyInputSymbol />
  <NPRCurrencyInputField />
  <NPRCurrencyInputHidden />
{/snippet}

<Plain
  tag="div"
  slot="npr-currency-input"
  state={snapshot}
  attrs={{
    "data-invalid": invalid ? "" : undefined,
    "data-filled": text !== "" ? "" : undefined,
  }}
  props={{ ...rest, children: children ?? fallback }}
/>
