<!--
@component
Picks a BS month, a year at a time. Bind `value` with a `{ year, month }`; submits `"YYYY-MM"`
under `name`.
-->
<script lang="ts">
import { type BsMonth, type Lang, parseBsMonthKey, toBsMonthKey } from "@nepali-ui/core"
import { initialPickerYear, monthPickerPage } from "@nepali-ui/primitives"
import { untrack } from "svelte"
import type { HTMLAttributes } from "svelte/elements"
import { useNepaliUI } from "../provider.js"
import PeriodGrid from "./PeriodGrid.svelte"

let {
  value = $bindable(),
  defaultValue = null,
  onValueChange,
  min,
  max,
  defaultYear,
  lang,
  digits,
  today,
  name,
  disabled = false,
  ...rest
}: HTMLAttributes<HTMLDivElement> & {
  value?: BsMonth | null
  defaultValue?: BsMonth | null
  onValueChange?: (value: BsMonth | null) => void
  min?: BsMonth
  max?: BsMonth
  defaultYear?: number
  lang?: Lang
  digits?: Lang
  today?: Date
  name?: string
  disabled?: boolean
} = $props()

const settings = useNepaliUI()
// Starting values: read once, on purpose.
let inner = $state<BsMonth | null>(untrack(() => defaultValue))
const current = $derived(value === undefined ? inner : value)
let year = $state(untrack(() => defaultYear ?? initialPickerYear(value ?? defaultValue, today)))
const page = $derived(
  monthPickerPage(year, {
    lang: lang ?? settings.lang,
    digits: digits ?? lang ?? settings.digits,
    ...(min ? { min } : {}),
    ...(max ? { max } : {}),
    ...(today ? { today } : {}),
  }),
)

function pick(key: string | null) {
  const next = key ? parseBsMonthKey(key) : null
  onValueChange?.(next)
  if (value === undefined) inner = next
  else value = next
}

function step(target: number | null) {
  if (target !== null) year = target
}
</script>

<div {...rest} data-slot="bs-month-picker" data-period-picker="">
  <div data-slot="period-picker-header">
    <button
      type="button"
      data-slot="period-picker-previous"
      aria-label={page.labels.previous}
      aria-disabled={page.previous === null ? "true" : undefined}
      data-disabled={page.previous === null ? "" : undefined}
      onclick={() => step(page.previous)}>‹</button
    >
    <h2 data-slot="period-picker-heading" aria-live="polite">{page.heading}</h2>
    <button
      type="button"
      data-slot="period-picker-next"
      aria-label={page.labels.next}
      aria-disabled={page.next === null ? "true" : undefined}
      data-disabled={page.next === null ? "" : undefined}
      onclick={() => step(page.next)}>›</button
    >
  </div>
  <PeriodGrid
    aria-label={page.labels.grid}
    options={page.options}
    bind:value={() => (current ? toBsMonthKey(current) : null), () => {}}
    {disabled}
    onValueChange={pick}
  />
  {#if name}
    <input type="hidden" {name} value={current ? toBsMonthKey(current) : ""} />
  {/if}
</div>
