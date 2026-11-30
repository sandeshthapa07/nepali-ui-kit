<script lang="ts">
import {
  BsCalendar,
  BsCalendarDay,
  BsCalendarGrid,
  BsCalendarHeading,
  BsCalendarWeeks,
  NepaliUIProvider,
} from "../lib/index.js"

let { today }: { today: Date } = $props()
</script>

<NepaliUIProvider lang="ne">
  <BsCalendar defaultValue={today} {today}>
    <BsCalendarHeading>
      {#snippet children(state)}{state.adLabel}{/snippet}
    </BsCalendarHeading>
    <BsCalendarGrid>
      <BsCalendarWeeks>
        {#snippet children(cell)}
          <BsCalendarDay value={cell.key}>
            {#snippet children(state)}{state.label}/{state.adLabel}{/snippet}
          </BsCalendarDay>
        {/snippet}
      </BsCalendarWeeks>
    </BsCalendarGrid>
  </BsCalendar>
</NepaliUIProvider>
