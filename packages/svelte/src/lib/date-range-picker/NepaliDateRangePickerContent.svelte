<!--
@component
The popover. Holds the presets and the calendar, or your own layout of
NepaliDateRangePickerPresets and NepaliDateRangePickerCalendar.
-->
<script lang="ts">
import { PopoverContent } from "@ui-sdk/svelte/popover"
import type { ComponentProps, Snippet } from "svelte"
import type { Without } from "../internal/types.js"
import { useRange } from "./context.js"
import NepaliDateRangePickerCalendar from "./NepaliDateRangePickerCalendar.svelte"
import NepaliDateRangePickerPresets from "./NepaliDateRangePickerPresets.svelte"

let {
  children,
  ...rest
}: Without<ComponentProps<typeof PopoverContent>, "children"> & {
  /** Your own layout inside the popover. Default: the presets, then the calendar. */
  children?: Snippet
} = $props()

useRange("NepaliDateRangePickerContent")
</script>

<PopoverContent data-nepali-date-range-picker-content="" {...rest}>
  {#if children}
    {@render children()}
  {:else}
    <NepaliDateRangePickerPresets />
    <NepaliDateRangePickerCalendar />
  {/if}
</PopoverContent>
