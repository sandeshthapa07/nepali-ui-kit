<!--
@component
The province, a native select of the seven provinces (or `filter.provinces`). Content replaces the
options and receives the select's state.
-->
<script lang="ts">
import type { Snippet } from "svelte"
import type { HTMLSelectAttributes } from "svelte/elements"
import type { Without } from "../internal/types.js"
import AddressSelect from "./AddressSelect.svelte"
import { type AddressSelectState, useAddress } from "./context.js"

let {
  ...rest
}: Without<HTMLSelectAttributes, "children" | "value"> & {
  children?: Snippet<[AddressSelectState]>
} = $props()
const address = useAddress("AddressProvince")
const options = $derived(
  address.provinces.map((province) => ({
    value: String(province.id),
    label: province.name[address.lang],
  })),
)
</script>

<AddressSelect
  {address}
  field="province"
  value={address.value.provinceId === null ? "" : String(address.value.provinceId)}
  {options}
  onPick={(picked) => address.set({ provinceId: picked ? Number(picked) : null })}
  emptyDisabled={false}
  attributes={rest}
/>
