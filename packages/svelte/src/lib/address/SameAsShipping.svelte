<!--
@component
The "billing address is the same" checkbox, with its label unless it has content, which receives
`{ checked }`.
-->
<script lang="ts">
import type { PartProps } from "@ui-sdk/svelte/primitive"
import Plain from "../internal/Plain.svelte"
import { useShippingBilling } from "./context.js"

type State = { checked: boolean }

let { children, ...rest }: PartProps<"label", State> = $props()
const context = useShippingBilling("SameAsShipping")
const checked = $derived(context.value.sameAsShipping)
</script>

{#snippet content(state: State)}
  <input
    type="checkbox"
    data-slot="same-as-shipping-checkbox"
    name={context.name ? `${context.name}.sameAsShipping` : "sameAsShipping"}
    {checked}
    disabled={context.shared.disabled}
    onchange={(event) => context.setSame(event.currentTarget.checked)}
  />
  {#if children}
    {@render children(state)}
  {:else}
    {context.labels.same}
  {/if}
{/snippet}

<Plain
  tag="label"
  slot="same-as-shipping"
  state={{ checked }}
  attrs={{ "data-checked": checked ? "" : undefined }}
  props={{ ...rest, children: content }}
/>
