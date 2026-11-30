<!--
@component
Opens the calendar: a ui-sdk PopoverTrigger showing the picked day in `format`, or the
placeholder. Content is a snippet of `{ value, label }`.
-->
<script lang="ts">
import { formatBs } from "@nepali-ui/core"
import { PopoverTrigger } from "@ui-sdk/svelte/popover"
import type { ComponentProps, Snippet } from "svelte"
import type { Without } from "../internal/types.js"
import { useDatePicker } from "./context.js"

type TriggerState = { value: Date | null; label: string | null }

let {
  children: content,
  ...rest
}: Without<ComponentProps<typeof PopoverTrigger>, "children"> & {
  /** Content, a snippet of the picked day and its formatted text. */
  children?: Snippet<[TriggerState]>
} = $props()

const picker = useDatePicker("NepaliDatePickerTrigger")
const label = $derived.by(() => {
  if (!picker.value) return null
  const lang = picker.calendar.lang ?? "ne"
  return formatBs(picker.value, picker.format, { lang, digits: picker.calendar.digits ?? lang })
})
</script>

<PopoverTrigger
  data-nepali-date-picker-trigger=""
  data-placeholder={picker.value ? undefined : ""}
  {...rest}
>
  {#if content}
    {@render content({ value: picker.value, label })}
  {:else}
    {label ?? picker.placeholder}
  {/if}
</PopoverTrigger>
