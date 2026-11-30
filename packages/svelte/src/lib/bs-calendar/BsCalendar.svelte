<!--
@component
A Bikram Sambat month calendar. Without content it renders a heading, Previous and Next, and the
grid. Bind `value`, `range` (with `mode="range"`) or `month`.
-->
<script lang="ts">
import {
  type BsCalendarMonthChangeReason,
  type BsCalendarOptions,
  type BsCalendarValueChangeReason,
  type BsDateRange,
  bsCalendar,
} from "@nepali-ui/primitives"
import type { ChangeDetails } from "@ui-sdk/core"
import { Part, type PartProps, usePart, usePrimitive } from "@ui-sdk/svelte/primitive"
import { setContext } from "svelte"
import { useNepaliUI } from "../provider.js"
import BsCalendarGrid from "./BsCalendarGrid.svelte"
import BsCalendarHeading from "./BsCalendarHeading.svelte"
import BsCalendarNext from "./BsCalendarNext.svelte"
import BsCalendarPrevious from "./BsCalendarPrevious.svelte"

type RootState = {
  value: Date | null
  range: BsDateRange | null
  picking: boolean
  month: string
  disabled: boolean
  readOnly: boolean
}
type Details = ChangeDetails<BsCalendarValueChangeReason>

let {
  value = $bindable(),
  range = $bindable(),
  month = $bindable(),
  onValueChange,
  onRangeChange,
  onMonthChange,
  mode,
  defaultValue,
  defaultRange,
  defaultMonth,
  min,
  max,
  maxDays,
  isDateDisabled,
  events,
  lang,
  digits,
  weekStartsOn,
  weekdayFormat,
  fixedWeeks,
  today,
  disabled,
  readOnly,
  deselectable,
  labels,
  children,
  ...rest
}: PartProps<"div", RootState, keyof BsCalendarOptions & string> & BsCalendarOptions = $props()

const id = $props.id()
const settings = useNepaliUI()
const handle = usePrimitive(bsCalendar, () => ({
  id,
  mode,
  get value() {
    return value
  },
  defaultValue,
  onValueChange: (next: Date | null, details: Details) => {
    onValueChange?.(next, details)
    if (!details.canceled) value = next
  },
  get range() {
    return range
  },
  defaultRange,
  onRangeChange: (next: BsDateRange | null, details: Details) => {
    onRangeChange?.(next, details)
    if (!details.canceled) range = next
  },
  get month() {
    return month
  },
  defaultMonth,
  onMonthChange: (next: string, details: ChangeDetails<BsCalendarMonthChangeReason>) => {
    onMonthChange?.(next, details)
    if (!details.canceled) month = next
  },
  min,
  max,
  maxDays,
  isDateDisabled,
  events,
  lang: lang ?? settings.lang,
  digits: digits ?? lang ?? settings.digits,
  weekStartsOn: weekStartsOn ?? settings.weekStartsOn,
  weekdayFormat,
  fixedWeeks,
  today,
  disabled,
  readOnly,
  deselectable,
  labels,
}))
setContext(bsCalendar, handle)
const root = usePart(handle, "root")
</script>

{#snippet fallback()}
  <div data-slot="bs-calendar-header">
    <BsCalendarPrevious />
    <BsCalendarHeading />
    <BsCalendarNext />
  </div>
  <BsCalendarGrid />
{/snippet}

<Part tag="div" part={root} props={{ ...rest, children: children ?? fallback }} />
