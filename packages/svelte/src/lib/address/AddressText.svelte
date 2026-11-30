<!--
@component
A text field for one address field, a ui-sdk Input. Internal: the text parts render it.
-->
<script lang="ts">
import type { AddressFieldName } from "@nepali-ui/primitives"
import type { ChangeDetails } from "@ui-sdk/core"
import { Input } from "@ui-sdk/svelte/input"
import type { AddressContext, AddressTextProps } from "./context.js"

let {
  address,
  field,
  value,
  onText,
  attributes,
}: {
  address: AddressContext
  field: AddressFieldName
  value: string
  /** Takes the typed text; returns what the field should show. */
  onText: (text: string) => string
  attributes: AddressTextProps
} = $props()

function change(next: string, details: ChangeDetails<string>) {
  if (onText(next) !== next) details.cancel()
}
</script>

<Input
  id={address.ids[field]}
  name={address.fieldName(field)}
  disabled={address.disabled}
  readOnly={address.readOnly}
  data-field={field}
  data-address-text=""
  {...attributes}
  bind:value={() => value, () => {}}
  onValueChange={change}
/>
