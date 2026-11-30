<!--
@component
A nearby landmark, which deliveries in Nepal often rely on: a text field.
-->
<script lang="ts">
import AddressText from "./AddressText.svelte"
import { type AddressTextProps, useAddress } from "./context.js"

let { ...rest }: AddressTextProps = $props()
const address = useAddress("AddressLandmark")
</script>

<AddressText
  {address}
  field="landmark"
  value={address.value.landmark}
  onText={(text) => {
    const landmark = text
    address.set({ landmark })
    return landmark
  }}
  attributes={{ autocomplete: "address-line2", ...rest }}
/>
