<!--
@component
A field's label, in the address's language unless it has content.
-->
<script lang="ts">
import type { AddressFieldName } from "@nepali-ui/primitives"
import type { PartProps } from "@ui-sdk/svelte/primitive"
import Plain from "../internal/Plain.svelte"
import { useAddress } from "./context.js"

type State = { field: AddressFieldName }

let { field, children, ...rest }: PartProps<"label", State> & { field: AddressFieldName } = $props()
const address = useAddress("AddressLabel")
</script>

{#snippet fallback()}{address.labels[field]}{/snippet}

<Plain
  tag="label"
  slot="address-label"
  state={{ field }}
  attrs={{ for: address.ids[field], "data-field": field }}
  props={{ ...rest, children: children ?? fallback }}
/>
