<!--
@component
The popover with the calendar. Content goes after the calendar, like a Today button. Pass a
`calendar` snippet to render your own calendar, such as a styled one: it receives every prop to
spread onto a `BsCalendar`.
-->
<script lang="ts">
import type { BsCalendarValueChangeReason } from "@nepali-ui/primitives"
import type { ChangeDetails } from "@ui-sdk/core"
import { PopoverContent } from "@ui-sdk/svelte/popover"
import type { ComponentProps, Snippet } from "svelte"
import BsCalendar from "../bs-calendar/BsCalendar.svelte"
import type { Without } from "../internal/types.js"
import { useDatePicker } from "./context.js"

type BsCalendarProps = ComponentProps<typeof BsCalendar>

let {
  calendarProps,
  calendar,
  children,
  ...rest
}: Without<ComponentProps<typeof PopoverContent>, "children"> & {
  /** Props for the calendar inside, such as `class` or your own parts as `children`. */
  calendarProps?: Without<BsCalendarProps, "value" | "defaultValue" | "onValueChange">
  /** Renders your own calendar in place of `BsCalendar`, from the props it should get. */
  calendar?: Snippet<[BsCalendarProps]>
  children?: Snippet
} = $props()

const picker = useDatePicker("NepaliDatePickerContent")
const calendarArgs = $derived<BsCalendarProps>({
  ...picker.calendar,
  ...calendarProps,
  value: picker.value,
  onValueChange: (next: Date | null, details: ChangeDetails<BsCalendarValueChangeReason>) => {
    picker.setValue(next)
    if (picker.closeOnSelect && next && details.reason === "item-press") picker.close()
  },
})
</script>

<PopoverContent data-nepali-date-picker-content="" {...rest}>
  {#if calendar}
    {@render calendar(calendarArgs)}
  {:else}
    <BsCalendar {...calendarArgs} bind:value={() => picker.value, () => {}} />
  {/if}
  {@render children?.()}
</PopoverContent>
