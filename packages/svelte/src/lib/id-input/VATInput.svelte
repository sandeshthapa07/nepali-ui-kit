<!--
@component
A VAT number field: the business's 9-digit PAN. A NepaliIdInput with `kind="vat"`; bind `value`.
-->
<script lang="ts">
import type { ComponentProps } from "svelte"
import type { Without } from "../internal/types.js"
import NepaliIdInput from "./NepaliIdInput.svelte"

let {
  value = $bindable(),
  ...rest
}: Without<ComponentProps<typeof NepaliIdInput>, "kind"> = $props()
</script>

<NepaliIdInput kind="vat" {...rest} bind:value />
