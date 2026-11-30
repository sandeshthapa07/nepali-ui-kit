<!--
@component
Tole, street or house: a text field.
-->
<script lang="ts">
import AddressText from "./AddressText.svelte"
import { type AddressTextProps, useAddress } from "./context.js"

let { ...rest }: AddressTextProps = $props()
const address = useAddress("AddressTole")
</script>

<AddressText
  {address}
  field="tole"
  value={address.value.tole}
  onText={(text) => {
    const tole = text
    address.set({ tole })
    return tole
  }}
  attributes={{ autocomplete: "address-line1", ...rest }}
/>
