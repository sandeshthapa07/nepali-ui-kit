<!--
@component
The weeks of the month. Its content can be a snippet of a cell that renders the day, with a
BsCalendarDay whose `value` is `cell.key`.
-->
<script lang="ts">
import type { BsCalendarCell } from "@nepali-ui/primitives"
import type { Snippet } from "svelte"
import type { HTMLAttributes } from "svelte/elements"
import BsCalendarWeek from "./BsCalendarWeek.svelte"
import { useGrid } from "./context.js"

let {
  children,
  ...rest
}: Omit<HTMLAttributes<HTMLTableSectionElement>, "children"> & {
  children?: Snippet<[BsCalendarCell]>
} = $props()
const grid = useGrid("BsCalendarWeeks")
</script>

<tbody {...rest}>
  {#each grid.state.rows as week, index (week[0]?.key ?? index)}
    <BsCalendarWeek {week} {index} day={children} />
  {/each}
</tbody>
