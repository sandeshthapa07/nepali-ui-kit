<!--
@component
A PAN field: 9 digits. A NepaliIdInput with `kind="pan"`; bind `value`.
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

<NepaliIdInput kind="pan" {...rest} bind:value />
