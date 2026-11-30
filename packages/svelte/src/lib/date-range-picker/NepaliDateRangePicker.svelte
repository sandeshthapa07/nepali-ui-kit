<!--
@component
Picks a range of BS days in a ui-sdk Popover, with presets such as "this month" and "this fiscal
year". Bind `value` (`{ from, to }`, both ends included) and `open`. Without content it renders
the trigger, the popover and the hidden inputs.
-->
<script lang="ts">
import {
  getRangePresets,
  type Pattern,
  type RangePreset,
  type RangePresetId,
} from "@nepali-ui/core"
import type { BsDateRange } from "@nepali-ui/primitives"
import { Popover } from "@ui-sdk/svelte/popover"
import { type Snippet, untrack } from "svelte"
import { useNepaliUI } from "../provider.js"
import { provideRange, type RangeCalendarSettings } from "./context.js"
import NepaliDateRangePickerContent from "./NepaliDateRangePickerContent.svelte"
import NepaliDateRangePickerHidden from "./NepaliDateRangePickerHidden.svelte"
import NepaliDateRangePickerTrigger from "./NepaliDateRangePickerTrigger.svelte"

let {
  value = $bindable(),
  defaultValue = null,
  onValueChange,
  open = $bindable(),
  defaultOpen = false,
  onOpenChange,
  presets,
  format = "medium",
  placeholder,
  closeOnSelect = true,
  startName,
  endName,
  children,
  ...calendar
}: RangeCalendarSettings & {
  /** The picked range of plain `Date`s, both ends included. Bind it to control the picker. */
  value?: BsDateRange | null
  defaultValue?: BsDateRange | null
  onValueChange?: (value: BsDateRange | null) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /**
   * Shortcuts beside the calendar: ids of ready-made ones, your own `{ id, label, range }`, or
   * `false` for none. Default: every ready-made one.
   */
  presets?: readonly (RangePresetId | RangePreset)[] | false
  /** How the trigger writes each end. Default `"medium"`. */
  format?: Pattern
  placeholder?: string
  /** Close once both ends are picked. Default `true`. */
  closeOnSelect?: boolean
  /** Submit the ends as AD `"YYYY-MM-DD"` under these names, through hidden inputs. */
  startName?: string
  endName?: string
  /** Your own layout of the trigger, the content and the rest. */
  children?: Snippet
} = $props()

const settings = useNepaliUI()
// Starting values: read once, on purpose.
let inner = $state.raw<BsDateRange | null>(untrack(() => defaultValue))
let innerOpen = $state(untrack(() => defaultOpen))
const current = $derived(value === undefined ? inner : value)
const isOpen = $derived(open ?? innerOpen)
const lang = $derived(calendar.lang ?? settings.lang)
const calendarSettings = $derived<RangeCalendarSettings>({ ...calendar, lang })

const resolved = $derived.by<RangePreset[]>(() => {
  if (presets === false) return []
  const ids = (presets ?? []).filter((item): item is RangePresetId => typeof item === "string")
  const ready = getRangePresets({
    lang,
    ...(presets ? { ids } : {}),
    ...(calendar.today ? { today: calendar.today } : {}),
  })
  if (!presets) return ready
  return presets.flatMap((item) =>
    typeof item === "string" ? ready.filter((preset) => preset.id === item) : [item],
  )
})

function setOpen(next: boolean) {
  onOpenChange?.(next)
  if (open === undefined) innerOpen = next
  else open = next
}

provideRange({
  get range() {
    return current
  },
  setRange(next) {
    onValueChange?.(next)
    if (value === undefined) inner = next
    else value = next
  },
  get calendar() {
    return calendarSettings
  },
  get presets() {
    return resolved
  },
  get format() {
    return format
  },
  get placeholder() {
    return placeholder ?? (lang === "ne" ? "मिति दायरा छान्नुहोस्" : "Pick a date range")
  },
  get closeOnSelect() {
    return closeOnSelect
  },
  get startName() {
    return startName
  },
  get endName() {
    return endName
  },
  close: () => setOpen(false),
})
</script>

<Popover bind:open={() => isOpen, (next) => setOpen(next)}>
  {#if children}
    {@render children()}
  {:else}
    <NepaliDateRangePickerTrigger />
    <NepaliDateRangePickerContent />
    <NepaliDateRangePickerHidden />
  {/if}
</Popover>
