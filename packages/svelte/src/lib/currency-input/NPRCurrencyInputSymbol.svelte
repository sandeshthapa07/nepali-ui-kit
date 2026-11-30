<!--
@component
The currency symbol before the field: `रु` or `Rs.` unless it has content.
-->
<script lang="ts">
import type { PartProps } from "@ui-sdk/svelte/primitive"
import Plain from "../internal/Plain.svelte"
import { type CurrencyState, useCurrency } from "./context.js"

let { children, ...rest }: PartProps<"span", CurrencyState> = $props()
const currency = useCurrency("NPRCurrencyInputSymbol")
</script>

{#snippet fallback()}{currency.symbol}{/snippet}

<Plain
  tag="span"
  slot="npr-currency-input-symbol"
  state={currency.state}
  attrs={{ "aria-hidden": "true" }}
  props={{ ...rest, children: children ?? fallback }}
/>
