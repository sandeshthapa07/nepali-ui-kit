<!--
@component
Opens the picker: a ui-sdk PopoverTrigger showing "from – to" in `format`, or the placeholder.
Content is a snippet of `{ value, label }`.
-->
<script lang="ts">
import { formatBs } from "@nepali-ui/core"
import type { BsDateRange } from "@nepali-ui/primitives"
import { PopoverTrigger } from "@ui-sdk/svelte/popover"
import type { ComponentProps, Snippet } from "svelte"
import type { Without } from "../internal/types.js"
import { useRange } from "./context.js"

type TriggerState = { value: BsDateRange | null; label: string | null }

let {
  children: content,
  ...rest
}: Without<ComponentProps<typeof PopoverTrigger>, "children"> & {
  children?: Snippet<[TriggerState]>
} = $props()

const picker = useRange("NepaliDateRangePickerTrigger")
const label = $derived.by(() => {
  const range = picker.range
  if (!range) return null
  const lang = picker.calendar.lang ?? "ne"
  const write = (date: Date) =>
    formatBs(date, picker.format, { lang, digits: picker.calendar.digits ?? lang })
  return `${write(range.from)} – ${write(range.to)}`
})
</script>

<PopoverTrigger
  data-nepali-date-range-picker-trigger=""
  data-placeholder={picker.range ? undefined : ""}
  {...rest}
>
  {#if content}
    {@render content({ value: picker.range, label })}
  {:else}
    {label ?? picker.placeholder}
  {/if}
</PopoverTrigger>
