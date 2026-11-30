<!--
@component
A citizenship certificate number field. A NepaliIdInput with `kind="citizenship"`; bind `value`.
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

<NepaliIdInput kind="citizenship" {...rest} bind:value />
