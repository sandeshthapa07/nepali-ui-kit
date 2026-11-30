<!--
@component
One preset: picks its range and closes the popover. `data-selected` while it matches the value.
Shows the preset's label unless it has content, which receives `{ preset, selected }`.
-->
<script lang="ts">
import { type RangePreset, toIsoDate } from "@nepali-ui/core"
import type { PartProps } from "@ui-sdk/svelte/primitive"
import Plain from "../internal/Plain.svelte"
import { useRange } from "./context.js"

type State = { preset: RangePreset; selected: boolean }

let {
  preset,
  onclick,
  children,
  ...rest
}: PartProps<"button", State, "onclick"> & {
  preset: RangePreset
  onclick?: (event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) => void
} = $props()

const picker = useRange("NepaliDateRangePickerPreset")
const selected = $derived(
  !!picker.range &&
    toIsoDate(picker.range.from) === toIsoDate(preset.range.from) &&
    toIsoDate(picker.range.to) === toIsoDate(preset.range.to),
)

function press(event: MouseEvent & { currentTarget: EventTarget & HTMLButtonElement }) {
  onclick?.(event)
  if (event.defaultPrevented) return
  picker.setRange(preset.range)
  if (picker.closeOnSelect) picker.close()
}
</script>

{#snippet fallback()}{preset.label}{/snippet}

<Plain
  tag="button"
  slot="nepali-date-range-preset"
  state={{ preset, selected }}
  attrs={{
    type: "button",
    "aria-pressed": String(selected),
    "data-selected": selected ? "" : undefined,
    onclick: press,
  }}
  props={{ ...rest, children: children ?? fallback }}
/>
