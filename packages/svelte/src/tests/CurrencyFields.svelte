<script lang="ts">
import {
  NPRCurrencyInput,
  NPRCurrencyInputField,
  NPRCurrencyInputHidden,
  NPRCurrencyInputWords,
} from "../lib/index.js"

let { onValueChange }: { onValueChange: (value: number | null) => void } = $props()
</script>

<NPRCurrencyInput name="amount" digits="en" lang="en" {onValueChange}>
  <NPRCurrencyInputField />
  <NPRCurrencyInputWords />
  <NPRCurrencyInputHidden />
</NPRCurrencyInput>
