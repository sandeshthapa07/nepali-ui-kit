<!--
@component
The month's holidays and events, a list. Its content receives the state with `events`.
-->
<script lang="ts">
import { formatBs } from "@nepali-ui/core"
import { type BsCalendarMonthEvent, bsCalendar } from "@nepali-ui/primitives"
import { Part, type PartProps, type PrimitiveHandle, usePart } from "@ui-sdk/svelte/primitive"
import { getEventName } from "nepali-day-picker/holidays"
import { getContext } from "svelte"

type State = { month: string; events: BsCalendarMonthEvent[] }
let { children, ...rest }: PartProps<"ul", State> = $props()
const handle = getContext<PrimitiveHandle<typeof bsCalendar>>(bsCalendar)
const list = usePart(bsCalendar, "events")

function days(entry: BsCalendarMonthEvent): string {
  const { lang, digits } = handle.state
  const day = (date: Date) => formatBs(date, "D", { lang, digits })
  const first = entry.dates[0]
  const last = entry.dates.at(-1)
  return first && last && first !== last ? `${day(first)}–${day(last)}` : first ? day(first) : ""
}
</script>

{#snippet fallback(state: State)}
  {#each state.events as entry, index (index)}
    <li data-slot="bs-calendar-event" data-holiday={entry.holiday ? "" : undefined}>
      <span data-slot="bs-calendar-event-days">{days(entry)}</span>
      <span data-slot="bs-calendar-event-name">{getEventName(entry.event, handle.state.lang)}</span>
    </li>
  {/each}
{/snippet}

<Part tag="ul" part={list} props={{ ...rest, children: children ?? fallback }} />
