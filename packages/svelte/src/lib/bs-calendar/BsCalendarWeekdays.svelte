<!--
@component
The header row. Its content can be a snippet of the column's index, with a BsCalendarWeekday.
-->
<script lang="ts">
import { bsCalendar } from "@nepali-ui/primitives"
import { Part, usePart } from "@ui-sdk/svelte/primitive"
import type { Snippet } from "svelte"
import type { HTMLAttributes } from "svelte/elements"
import BsCalendarWeekday from "./BsCalendarWeekday.svelte"
import { useGrid } from "./context.js"

let {
  children,
  ...rest
}: Omit<HTMLAttributes<HTMLTableSectionElement>, "children"> & { children?: Snippet<[number]> } =
  $props()
const grid = useGrid("BsCalendarWeekdays")
const row = usePart(bsCalendar, "weekdays")
</script>

{#snippet cells()}
  {#each grid.state.weekdays as weekday, index (weekday)}
    {#if children}
      {@render children(index)}
    {:else}
      <BsCalendarWeekday {index} />
    {/if}
  {/each}
{/snippet}

<thead {...rest}>
  <Part tag="tr" part={row} props={{ children: cells }} />
</thead>
