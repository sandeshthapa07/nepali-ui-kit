<script lang="ts">
import { type BsCalendarCell, bsCalendar } from "@nepali-ui/primitives"
import { Part, usePart } from "@ui-sdk/svelte/primitive"
import type { Snippet } from "svelte"
import BsCalendarDay from "./BsCalendarDay.svelte"

// One week's row, for BsCalendarWeeks.
let {
  week,
  index,
  day,
}: { week: BsCalendarCell[]; index: number; day?: Snippet<[BsCalendarCell]> } = $props()
// Each row needs its own key, or the rows share one part.
const row = usePart(bsCalendar, "week", () => ({ id: String(index) }))
</script>

{#snippet cells()}
  {#each week as cell (cell.key)}
    {#if !cell.inRange}
      <td></td>
    {:else if day}
      {@render day(cell)}
    {:else}
      <BsCalendarDay value={cell.key} />
    {/if}
  {/each}
{/snippet}

<Part tag="tr" part={row} props={{ children: cells }} />
