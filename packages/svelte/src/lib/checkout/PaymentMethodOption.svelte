<!--
@component
One method as a clickable card: a label holding the radio, icon, name and description. Content
replaces what follows the radio and receives `{ method }`. Style the card from the radio inside it,
like `:has([data-checked])`.
-->
<script lang="ts">
import type { PartProps } from "@ui-sdk/svelte/primitive"
import { Radio, RadioIndicator } from "@ui-sdk/svelte/radio"
import Plain from "../internal/Plain.svelte"
import { type PaymentMethod, useMethods } from "./context.js"

type State = { method: PaymentMethod }

let { method, children, ...rest }: PartProps<"label", State> & { method: PaymentMethod } = $props()
useMethods("PaymentMethodOption")
</script>

{#snippet content(state: State)}
  <Radio value={method.id} disabled={method.disabled} data-payment-method-radio="">
    <RadioIndicator />
  </Radio>
  {#if children}
    {@render children(state)}
  {:else}
    {#if method.icon}
      <span data-slot="payment-method-icon">{@render method.icon()}</span>
    {/if}
    <span data-slot="payment-method-text">
      <span data-slot="payment-method-label">{method.label}</span>
      {#if method.description}
        <span data-slot="payment-method-description">{method.description}</span>
      {/if}
    </span>
  {/if}
{/snippet}

<Plain
  tag="label"
  slot="payment-method"
  state={{ method }}
  attrs={{ "data-method": method.id, "data-disabled": method.disabled ? "" : undefined }}
  props={{ ...rest, children: content }}
/>
