<!--
@component
A native select for one address field. Internal: AddressProvince, AddressDistrict,
AddressMunicipality and AddressWard render it. Content replaces the options and receives the state.
-->
<script lang="ts">
import type { AddressFieldName } from "@nepali-ui/primitives"
import type { Snippet } from "svelte"
import type { AddressContext, AddressSelectState } from "./context.js"

type Change = Event & { currentTarget: EventTarget & HTMLSelectElement }

let {
  address,
  field,
  value,
  options,
  onPick,
  emptyDisabled,
  attributes,
}: {
  address: AddressContext
  field: AddressFieldName
  value: string
  options: { value: string; label: string }[]
  onPick: (value: string) => void
  emptyDisabled: boolean
  /** The part's own props: select attributes, or content replacing the options. */
  attributes: { children?: Snippet<[AddressSelectState]>; [attribute: string]: unknown }
} = $props()

const { children, onchange, ...rest } = $derived(attributes)
const state = $derived<AddressSelectState>({
  field,
  value,
  options,
  empty: options.length === 0,
})

function change(event: Change) {
  if (typeof onchange === "function") onchange(event)
  if (!event.defaultPrevented && !address.readOnly) onPick(event.currentTarget.value)
}
</script>

<select
  data-slot={`address-${field === "postalCode" ? "postal-code" : field}`}
  id={address.ids[field]}
  name={address.fieldName(field)}
  disabled={address.disabled || emptyDisabled || undefined}
  aria-label={address.labels[field]}
  data-field={field}
  data-empty={options.length === 0 ? "" : undefined}
  {...rest}
  {value}
  onchange={change}
>
  {#if children}
    {@render children(state)}
  {:else}
    <option value="">{address.labels.choose}</option>
    {#each options as option (option.value)}
      <option value={option.value}>{option.label}</option>
    {/each}
  {/if}
</select>
