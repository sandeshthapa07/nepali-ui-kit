<!--
@component
The ward: a select of the municipality's wards when the local level is known, else a number field.
-->
<script lang="ts">
import { readWard, wardOptions } from "@nepali-ui/primitives"
import type { Snippet } from "svelte"
import type { Without } from "../internal/types.js"
import AddressSelect from "./AddressSelect.svelte"
import AddressText from "./AddressText.svelte"
import { type AddressSelectState, type AddressTextProps, useAddress } from "./context.js"

let {
  ...rest
}: Without<AddressTextProps, "children"> & {
  /** With a select, replaces the options and receives its state. */
  children?: Snippet<[AddressSelectState]>
} = $props()
const address = useAddress("AddressWard")
const level = $derived(address.levels?.find((item) => item.id === address.value.municipality))
const options = $derived(level ? wardOptions(level, address.lang) : [])
const shown = $derived(address.value.ward === null ? "" : String(address.value.ward))
</script>

{#if !level}
  <AddressText
    {address}
    field="ward"
    value={shown}
    onText={(text) => {
      const ward = readWard(text)
      address.set({ ward })
      return ward === null ? "" : String(ward)
    }}
    attributes={{ inputmode: "numeric", ...(rest as AddressTextProps) }}
  />
{:else}
  <AddressSelect
    {address}
    field="ward"
    value={shown}
    {options}
    onPick={(picked) => address.set({ ward: picked ? Number(picked) : null })}
    emptyDisabled={false}
    attributes={rest}
  />
{/if}
