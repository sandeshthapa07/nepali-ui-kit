<!--
@component
The shipping address: a fieldset with a legend and AddressFields, which takes its props. `legend`
is text, a snippet of the default label, or `null` for none.
-->
<script lang="ts">
import type { ComponentProps, Snippet } from "svelte"
import type { Without } from "../internal/types.js"
import AddressFields from "./AddressFields.svelte"
import AddressSection from "./AddressSection.svelte"
import { useShippingBilling } from "./context.js"

let {
  legend,
  ...rest
}: Without<
  ComponentProps<typeof AddressFields>,
  "value" | "defaultValue" | "onValueChange" | "name"
> & {
  legend?: string | Snippet<[string]> | null
} = $props()
const context = useShippingBilling("ShippingAddress")
</script>

<AddressSection {context} kind="shipping" {legend} attributes={rest} />
