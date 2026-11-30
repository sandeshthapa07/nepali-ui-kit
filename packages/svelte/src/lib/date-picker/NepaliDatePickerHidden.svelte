<!--
@component
Submits the picked day as AD `"YYYY-MM-DD"` under the picker's `name`. Renders nothing without one.
-->
<script lang="ts">
import { toIsoDate } from "@nepali-ui/core"
import type { HTMLInputAttributes } from "svelte/elements"
import { useDatePicker } from "./context.js"

let { ...rest }: Omit<HTMLInputAttributes, "name" | "value" | "type"> = $props()
const picker = useDatePicker("NepaliDatePickerHidden")
</script>

{#if picker.name}
  <input
    {...rest}
    type="hidden"
    name={picker.name}
    value={picker.value ? toIsoDate(picker.value) : ""}
    data-slot="nepali-date-picker-hidden"
  />
{/if}
