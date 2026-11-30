<!--
@component
The amount in words, such as "एक लाख पचास हजार रुपैयाँ मात्र". Empty while the field is.
-->
<script lang="ts">
import { amountInWords } from "@nepali-ui/core"
import type { PartProps } from "@ui-sdk/svelte/primitive"
import Plain from "../internal/Plain.svelte"
import { type CurrencyState, useCurrency } from "./context.js"

let { children, ...rest }: PartProps<"span", CurrencyState> = $props()
const currency = useCurrency("NPRCurrencyInputWords")
const text = $derived.by(() => {
  const amount = currency.state.value
  if (amount === null || amount < 0) return ""
  try {
    return amountInWords(amount, { lang: currency.lang })
  } catch {
    return ""
  }
})
</script>

{#snippet fallback()}{text}{/snippet}

<Plain
  tag="span"
  slot="npr-currency-input-words"
  state={currency.state}
  attrs={{ "aria-live": "polite" }}
  props={{ ...rest, children: children ?? fallback }}
/>
