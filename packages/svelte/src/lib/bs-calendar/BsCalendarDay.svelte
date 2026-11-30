<!--
@component
A day, keyed by its AD date `"YYYY-MM-DD"`. Shows the BS day unless it has content; content
receives the day's state with `label`, `adLabel`, `holiday`, `events` and the rest.
-->
<script lang="ts">
import { type BsCalendarDayState, bsCalendar } from "@nepali-ui/primitives"
import { Part, type PartProps, usePart } from "@ui-sdk/svelte/primitive"

let {
  value,
  children,
  ...rest
}: PartProps<"td", BsCalendarDayState, "value"> & {
  value: string
} = $props()
const day = usePart(bsCalendar, "day", () => ({ value }))
</script>

{#snippet fallback(state: BsCalendarDayState)}{state.label}{/snippet}

<Part tag="td" part={day} props={{ ...rest, children: children ?? fallback }} />
