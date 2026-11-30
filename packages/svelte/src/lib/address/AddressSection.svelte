<!--
@component
A fieldset with a legend and AddressFields for one side of a shipping and billing pair. Internal:
ShippingAddress and BillingAddress render it.
-->
<script lang="ts">
import type { Address } from "@nepali-ui/data"
import type { ComponentProps, Snippet } from "svelte"
import AddressFields from "./AddressFields.svelte"
import type { ShippingBillingContext } from "./context.js"

type FieldsProps = ComponentProps<typeof AddressFields>

let {
  context,
  kind,
  legend,
  attributes,
}: {
  context: ShippingBillingContext
  kind: "shipping" | "billing"
  legend: string | Snippet<[string]> | null | undefined
  attributes: FieldsProps
} = $props()

const label = $derived(context.labels[kind])
const address = $derived(context.value[kind])

function change(next: Address) {
  if (kind === "shipping") context.setShipping(next)
  else context.setBilling(next)
}
</script>

<fieldset data-slot={`${kind}-address`} disabled={context.shared.disabled}>
  {#if legend !== null}
    <legend data-slot="address-legend">
      {#if typeof legend === "function"}
        {@render legend(label)}
      {:else}
        {legend ?? label}
      {/if}
    </legend>
  {/if}
  <AddressFields
    lang={context.lang}
    {...context.shared}
    {...attributes}
    name={context.name ? `${context.name}.${kind}` : kind}
    bind:value={() => address, () => {}}
    onValueChange={change}
  />
</fieldset>
