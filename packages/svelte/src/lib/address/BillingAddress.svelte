<!--
@component
The billing address, like ShippingAddress. Renders nothing while "same as shipping" is on.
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
const context = useShippingBilling("BillingAddress")
</script>

{#if !context.value.sameAsShipping}
  <AddressSection {context} kind="billing" {legend} attributes={rest} />
{/if}
