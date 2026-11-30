<!--
@component
The range calendar, wired to the picker. Takes `BsCalendar`'s props, like `class` or your own
parts as content. Pass a `calendar` snippet to render your own calendar component, such as a styled
one: it receives every prop to spread onto a `BsCalendar`.
-->
<script lang="ts">
import { formatBs } from "@nepali-ui/core"
import type { BsCalendarValueChangeReason, BsDateRange } from "@nepali-ui/primitives"
import type { ChangeDetails } from "@ui-sdk/core"
import type { ComponentProps, Snippet } from "svelte"
import BsCalendar from "../bs-calendar/BsCalendar.svelte"
import type { Without } from "../internal/types.js"
import { useRange } from "./context.js"

type BsCalendarProps = ComponentProps<typeof BsCalendar>

let {
  calendar,
  ...calendarProps
}: Without<BsCalendarProps, "mode" | "range" | "defaultRange" | "onRangeChange"> & {
  /** Renders your own calendar in place of `BsCalendar`, from the props it should get. */
  calendar?: Snippet<[BsCalendarProps]>
} = $props()

const picker = useRange("NepaliDateRangePickerCalendar")
const monthOf = (date: Date) => formatBs(date, "YYYY-MM", { lang: "en" })
const calendarArgs = $derived<BsCalendarProps>({
  ...picker.calendar,
  ...(picker.range ? { defaultMonth: monthOf(picker.range.from) } : {}),
  ...calendarProps,
  mode: "range",
  range: picker.range,
  onRangeChange: (
    next: BsDateRange | null,
    details: ChangeDetails<BsCalendarValueChangeReason>,
  ) => {
    picker.setRange(next)
    if (picker.closeOnSelect && next && details.reason === "item-press") picker.close()
  },
})
</script>

{#if calendar}
  {@render calendar(calendarArgs)}
{:else}
  <BsCalendar {...calendarArgs} bind:range={() => picker.range, () => {}} />
{/if}
