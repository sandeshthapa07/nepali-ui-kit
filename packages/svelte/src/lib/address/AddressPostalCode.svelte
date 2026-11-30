<!--
@component
The postal code: a five-digit text field. Not in the default layout; add it where you want it.
-->
<script lang="ts">
import { readPostalCode } from "@nepali-ui/primitives"
import AddressText from "./AddressText.svelte"
import { type AddressTextProps, useAddress } from "./context.js"

let { ...rest }: AddressTextProps = $props()
const address = useAddress("AddressPostalCode")
</script>

<AddressText
  {address}
  field="postalCode"
  value={address.value.postalCode}
  onText={(text) => {
    const postalCode = readPostalCode(text)
    address.set({ postalCode })
    return postalCode
  }}
  attributes={{ inputmode: "numeric", autocomplete: "postal-code", ...rest }}
/>
