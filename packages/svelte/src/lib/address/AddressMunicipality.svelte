<!--
@component
The municipality: a select of the district's local levels when `localLevels` gives data, else a
text field. Pass `asText` to always type it.
-->
<script lang="ts">
import type { Snippet } from "svelte"
import type { Without } from "../internal/types.js"
import AddressSelect from "./AddressSelect.svelte"
import AddressText from "./AddressText.svelte"
import { type AddressSelectState, type AddressTextProps, useAddress } from "./context.js"

let {
  asText = false,
  ...rest
}: Without<AddressTextProps, "children"> & {
  /** Always a text field, even with `localLevels`. */
  asText?: boolean
  /** With a select, replaces the options and receives its state. */
  children?: Snippet<[AddressSelectState]>
} = $props()
const address = useAddress("AddressMunicipality")
const levels = $derived(address.levels ?? [])
const options = $derived(
  levels.map((level) => ({ value: level.id, label: level.name[address.lang] })),
)
</script>

{#if !address.hasSource || asText}
  <AddressText
    {address}
    field="municipality"
    value={address.value.municipality}
    onText={(municipality) => {
      address.set({ municipality })
      return municipality
    }}
    attributes={{ autocomplete: "address-level2", ...(rest as AddressTextProps) }}
  />
{:else}
  <AddressSelect
    {address}
    field="municipality"
    value={address.value.municipality}
    {options}
    onPick={(municipality) => address.set({ municipality })}
    emptyDisabled={levels.length === 0}
    attributes={rest}
  />
{/if}
