<!--
@component
A button that opens a BS calendar in a ui-sdk Popover. Bind `value` (a plain `Date`) and `open`.
Without content it renders the trigger, the popover and a hidden input when `name` is set; give it
your own layout of NepaliDatePickerTrigger, NepaliDatePickerContent and NepaliDatePickerHidden.
-->
<script lang="ts">
import type { Pattern } from "@nepali-ui/core"
import { Popover } from "@ui-sdk/svelte/popover"
import { type Snippet, untrack } from "svelte"
import { useNepaliUI } from "../provider.js"
import { type DatePickerCalendarSettings, provideDatePicker } from "./context.js"
import NepaliDatePickerContent from "./NepaliDatePickerContent.svelte"
import NepaliDatePickerHidden from "./NepaliDatePickerHidden.svelte"
import NepaliDatePickerTrigger from "./NepaliDatePickerTrigger.svelte"

let {
  value = $bindable(),
  defaultValue = null,
  onValueChange,
  open = $bindable(),
  defaultOpen = false,
  onOpenChange,
  format = "long",
  placeholder,
  name,
  closeOnSelect = true,
  children,
  ...calendar
}: DatePickerCalendarSettings & {
  /** The picked day, a plain `Date`. Bind it to control the picker. */
  value?: Date | null
  defaultValue?: Date | null
  onValueChange?: (value: Date | null) => void
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  /** How the trigger writes the day. Default `"long"` (१२ बैशाख २०८२). */
  format?: Pattern
  /** Shown in the trigger before a day is picked. */
  placeholder?: string
  /** Submits the day as AD `"YYYY-MM-DD"` under this name, through a hidden input. */
  name?: string
  /** Close the popover once a day is picked. Default `true`. */
  closeOnSelect?: boolean
  /** Your own layout of the trigger, the content and the rest. */
  children?: Snippet
} = $props()

const settings = useNepaliUI()
// Starting values: read once, on purpose.
let inner = $state<Date | null>(untrack(() => defaultValue))
let innerOpen = $state(untrack(() => defaultOpen))
const current = $derived(value === undefined ? inner : value)
const isOpen = $derived(open ?? innerOpen)
const lang = $derived(calendar.lang ?? settings.lang)
const calendarSettings = $derived<DatePickerCalendarSettings>({ ...calendar, lang })

function setOpen(next: boolean) {
  onOpenChange?.(next)
  if (open === undefined) innerOpen = next
  else open = next
}

provideDatePicker({
  get value() {
    return current
  },
  setValue(next) {
    onValueChange?.(next)
    if (value === undefined) inner = next
    else value = next
  },
  get calendar() {
    return calendarSettings
  },
  get format() {
    return format
  },
  get placeholder() {
    return placeholder ?? (lang === "ne" ? "मिति छान्नुहोस्" : "Pick a date")
  },
  get name() {
    return name
  },
  get closeOnSelect() {
    return closeOnSelect
  },
  close: () => setOpen(false),
})
</script>

<Popover bind:open={() => isOpen, (next) => setOpen(next)}>
  {#if children}
    {@render children()}
  {:else}
    <NepaliDatePickerTrigger />
    <NepaliDatePickerContent />
    <NepaliDatePickerHidden />
  {/if}
</Popover>
