<!--
@component
Pick a delivery day and a time slot. Days are labelled the Nepali way (आज, भोलि, then weekday and
BS date); Saturdays and public holidays are skipped unless you say otherwise. Built on two
PeriodGrids, so arrow keys work in each. Bind `value`, `{ date, slot }`. Without content it renders
DeliveryDays then DeliverySlots.
-->
<script lang="ts">
import { type Lang, toIsoDate } from "@nepali-ui/core"
import {
  DELIVERY_LABELS,
  type DeliverySlot,
  type DeliverySlotValue,
  deliveryDayOptions,
  deliverySlotOptions,
  getDeliverySlots,
  pickDeliveryDay,
} from "@nepali-ui/primitives"
import type { PartProps } from "@ui-sdk/svelte/primitive"
import type { CalendarEvent } from "nepali-day-picker/holidays"
import { untrack } from "svelte"
import Plain from "../internal/Plain.svelte"
import { useNepaliUI } from "../provider.js"
import { provideSlots } from "./context.js"
import DeliveryDays from "./DeliveryDays.svelte"
import DeliverySlots from "./DeliverySlots.svelte"

type State = { value: DeliverySlotValue | null }

let {
  value = $bindable(),
  defaultValue = null,
  onValueChange,
  days = 7,
  startOffset = 0,
  slots,
  events,
  deliverOnHolidays = false,
  deliverOnSaturdays = false,
  isDateDisabled,
  isSlotDisabled,
  today,
  lang,
  digits,
  name,
  children,
  ...rest
}: PartProps<"div", State, "value" | "defaultValue" | "lang" | "name"> & {
  value?: DeliverySlotValue | null
  defaultValue?: DeliverySlotValue | null
  onValueChange?: (value: DeliverySlotValue | null) => void
  /** Days offered. Default `7`. */
  days?: number
  /** First day offered, counted from today: `1` starts tomorrow. Default `0`. */
  startOffset?: number
  /** Slots each day. Default `getDeliverySlots(lang)`. */
  slots?: readonly DeliverySlot[]
  /** Holidays in nepali-day-picker's format; holidays can't be picked unless `deliverOnHolidays`. */
  events?: readonly CalendarEvent[]
  deliverOnHolidays?: boolean
  /** Saturdays can't be picked unless this is set. Default `false`. */
  deliverOnSaturdays?: boolean
  /** Days that can't be picked for your own reasons. */
  isDateDisabled?: (date: Date) => boolean
  /** Slots that can't be picked on a day, such as morning on today after 9am. */
  isSlotDisabled?: (date: Date, slot: string) => boolean
  today?: Date
  lang?: Lang
  digits?: Lang
  /** Submits `name.date` (AD `"YYYY-MM-DD"`) and `name.slot`. */
  name?: string
} = $props()

const settings = useNepaliUI()
const language = $derived(lang ?? settings.lang)
const script = $derived(digits ?? lang ?? settings.digits)
// The starting value: read once, on purpose.
let inner = $state.raw<DeliverySlotValue | null>(untrack(() => defaultValue))
const current = $derived(value === undefined ? inner : value)

// Memoized, so the grids get the same options until something they depend on changes.
const dayOptions = $derived(
  deliveryDayOptions({
    days,
    startOffset,
    deliverOnHolidays,
    deliverOnSaturdays,
    lang: language,
    digits: script,
    ...(events ? { events } : {}),
    ...(isDateDisabled ? { isDateDisabled } : {}),
    ...(today ? { today } : {}),
  }),
)
const slotOptions = $derived(
  deliverySlotOptions(slots ?? getDeliverySlots(language), current, isSlotDisabled),
)

function setValue(next: DeliverySlotValue | null) {
  onValueChange?.(next)
  if (value === undefined) inner = next
  else value = next
}

provideSlots({
  get dayOptions() {
    return dayOptions
  },
  get slotOptions() {
    return slotOptions
  },
  get value() {
    return current
  },
  pickDay: (key) => setValue(pickDeliveryDay(key, current, isSlotDisabled)),
  pickSlot: (key) => {
    if (current) setValue({ date: current.date, slot: key })
  },
  get labels() {
    return DELIVERY_LABELS[language]
  },
})
</script>

{#snippet content(state: State)}
  {#if children}
    {@render children(state)}
  {:else}
    <DeliveryDays />
    <DeliverySlots />
  {/if}
  {#if name}
    <input type="hidden" name={`${name}.date`} value={current ? toIsoDate(current.date) : ""} />
    <input type="hidden" name={`${name}.slot`} value={current?.slot ?? ""} />
  {/if}
{/snippet}

<Plain
  tag="div"
  slot="delivery-slot-picker"
  state={{ value: current }}
  props={{ ...rest, children: content }}
/>
