<!--
@component
Submits the amount as a plain number under the field's `name`. Renders nothing without one.
-->
<script lang="ts">
import { useCurrency } from "./context.js"

const currency = useCurrency("NPRCurrencyInputHidden")
</script>

{#if currency.name}
  <input
    type="hidden"
    name={currency.name}
    value={currency.state.value === null ? "" : String(currency.state.value)}
  />
{/if}
