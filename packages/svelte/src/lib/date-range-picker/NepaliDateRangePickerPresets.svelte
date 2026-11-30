<!--
@component
The preset buttons. Content is a snippet of each preset, like
`{#snippet children(preset)}<NepaliDateRangePickerPreset {preset} class="…" />{/snippet}`.
Renders nothing without presets.
-->
<script lang="ts">
import type { RangePreset } from "@nepali-ui/core"
import type { PartProps } from "@ui-sdk/svelte/primitive"
import type { Snippet } from "svelte"
import Plain from "../internal/Plain.svelte"
import { useRange } from "./context.js"
import NepaliDateRangePickerPreset from "./NepaliDateRangePickerPreset.svelte"

type State = { presets: RangePreset[] }

let {
  children: item,
  ...rest
}: PartProps<"div", State, "children"> & {
  /** Renders each preset yourself, with a NepaliDateRangePickerPreset. */
  children?: Snippet<[RangePreset]>
} = $props()

const picker = useRange("NepaliDateRangePickerPresets")
</script>

{#snippet content()}
  {#each picker.presets as preset (preset.id)}
    {#if item}
      {@render item(preset)}
    {:else}
      <NepaliDateRangePickerPreset {preset} />
    {/if}
  {/each}
{/snippet}

{#if picker.presets.length > 0}
  <Plain
    tag="div"
    slot="nepali-date-range-presets"
    state={{ presets: picker.presets }}
    attrs={{
      role: "group",
      "aria-label": picker.calendar.lang === "en" ? "Presets" : "छिटो छनोट",
    }}
    props={{ ...rest, children: content }}
  />
{/if}
