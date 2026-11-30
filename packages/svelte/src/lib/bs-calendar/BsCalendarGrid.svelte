<!--
@component
The month's grid, a table. Without content it renders its weekdays and weeks.
-->
<script lang="ts">
import { bsCalendar } from "@nepali-ui/primitives"
import { Part, type PartProps, usePart } from "@ui-sdk/svelte/primitive"
import BsCalendarWeekdays from "./BsCalendarWeekdays.svelte"
import BsCalendarWeeks from "./BsCalendarWeeks.svelte"
import { type GridState, provideGrid } from "./context.js"

let { children, ...rest }: PartProps<"table", GridState> = $props()
const grid = usePart(bsCalendar, "grid")
provideGrid({
  get state() {
    return grid.state as GridState
  },
})
</script>

{#snippet fallback()}
  <BsCalendarWeekdays />
  <BsCalendarWeeks />
{/snippet}

<Part tag="table" part={grid} props={{ ...rest, children: children ?? fallback }} />
