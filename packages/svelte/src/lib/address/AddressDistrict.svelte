<!--
@component
The district, a native select of the chosen province's districts. Disabled until one is chosen.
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
const address = useAddress("AddressDistrict")
const options = $derived(
  address.districts.map((district) => ({
    value: district.id,
    label: district.name[address.lang],
  })),
)
</script>

<AddressSelect
  {address}
  field="district"
  value={address.value.districtId ?? ""}
  {options}
  onPick={(picked) => address.set({ districtId: picked || null })}
  emptyDisabled={address.districts.length === 0}
  attributes={rest}
/>
