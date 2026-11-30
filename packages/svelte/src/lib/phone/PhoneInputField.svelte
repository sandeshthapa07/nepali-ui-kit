<!--
@component
The text field, a ui-sdk `Input` with the phone keyboard. Other attributes go to the input.
-->
<script lang="ts">
import { Input } from "@ui-sdk/svelte/input"
import type { HTMLInputAttributes } from "svelte/elements"
import { usePhone } from "./context.js"

let { ...rest }: Omit<HTMLInputAttributes, "value" | "disabled" | "readonly" | "required"> =
  $props()
const phone = usePhone("PhoneInputField")
</script>

<Input
  type="tel"
  inputmode="tel"
  autocomplete="tel-national"
  placeholder="98XXXXXXXX"
  aria-invalid={phone.status.invalid ? "true" : undefined}
  disabled={phone.disabled}
  readOnly={phone.readOnly}
  required={phone.required}
  {...rest}
  value={phone.value}
  onValueChange={(next: string) => phone.setValue(next)}
/>
