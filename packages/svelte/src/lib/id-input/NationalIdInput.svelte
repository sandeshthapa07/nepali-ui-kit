<!--
@component
A National Identity Number field: 10 digits, shown 123-456-789-0. A NepaliIdInput with `kind="nid"`; bind `value`.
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

<NepaliIdInput kind="nid" {...rest} bind:value />
