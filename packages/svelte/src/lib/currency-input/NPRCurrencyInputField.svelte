<!--
@component
The text field, a ui-sdk `Input` with a decimal keypad on phones. Other attributes go to the input.
-->
<script lang="ts">
import type { ChangeDetails } from "@ui-sdk/core"
import { Input } from "@ui-sdk/svelte/input"
import { type ComponentProps, tick } from "svelte"
import type { Without } from "../internal/types.js"
import { useCurrency } from "./context.js"

let {
  onblur,
  ...rest
}: Without<ComponentProps<typeof Input>, "value" | "defaultValue" | "onValueChange" | "onblur"> & {
  onblur?: (event: FocusEvent & { currentTarget: EventTarget & HTMLInputElement }) => void
} = $props()

const currency = useCurrency("NPRCurrencyInputField")

function change(next: string, details: ChangeDetails<string>) {
  const el = details.event?.target instanceof HTMLInputElement ? details.event.target : null
  const edit = currency.setText(next, el ? el.selectionStart : null)
  if (edit.text !== next) details.cancel()
  // Put the caret back after the same digit it followed, once the grouped text is in the field.
  const caret = edit.caret
  if (el && caret !== null) {
    tick().then(() => {
      if (el.ownerDocument.activeElement === el) el.setSelectionRange(caret, caret)
    })
  }
}

function blur(event: FocusEvent & { currentTarget: EventTarget & HTMLInputElement }) {
  currency.finish()
  onblur?.(event)
}
</script>

<Input
  inputmode="decimal"
  autocomplete="off"
  placeholder={currency.digits === "ne" ? "०" : "0"}
  aria-invalid={currency.state.invalid ? "true" : undefined}
  disabled={currency.disabled}
  readOnly={currency.readOnly}
  required={currency.required}
  {...rest}
  bind:value={() => currency.state.text, () => {}}
  onValueChange={change}
  onblur={blur}
/>
