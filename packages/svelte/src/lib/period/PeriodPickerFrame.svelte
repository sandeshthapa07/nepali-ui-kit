<!--
@component
The shared layout of the paged pickers: a heading with Previous and Next above a PeriodGrid, and a
hidden input under `name`. Internal: BsYearPicker and FiscalYearPicker render it.
-->
<script lang="ts">
import type { PeriodPage } from "@nepali-ui/primitives"
import type { HTMLAttributes } from "svelte/elements"
import PeriodGrid from "./PeriodGrid.svelte"

let {
  slot,
  page,
  value,
  disabled,
  name,
  onPick,
  onStep,
  attributes,
}: {
  slot: string
  page: PeriodPage
  value: string | null
  disabled: boolean
  name: string | undefined
  onPick: (key: string | null) => void
  onStep: (target: number) => void
  attributes: HTMLAttributes<HTMLDivElement>
} = $props()

function step(target: number | null) {
  if (target !== null) onStep(target)
}
</script>

<div {...attributes} data-slot={slot} data-period-picker="">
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
    bind:value={() => value, () => {}}
    {disabled}
    onValueChange={onPick}
  />
  {#if name}
    <input type="hidden" {name} value={value ?? ""} />
  {/if}
</div>
