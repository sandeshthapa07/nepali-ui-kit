<!--
@component
The days, a PeriodGrid. Takes its props, like `columns`, `class` and an `option` snippet.
-->
<script lang="ts">
import { toIsoDate } from "@nepali-ui/core"
import type { ComponentProps } from "svelte"
import type { Without } from "../internal/types.js"
import PeriodGrid from "../period/PeriodGrid.svelte"
import { useSlots } from "./context.js"

let {
  ...rest
}: Without<
  ComponentProps<typeof PeriodGrid>,
  "value" | "defaultValue" | "onValueChange" | "options"
> = $props()
const context = useSlots("DeliveryDays")
const value = $derived(context.value ? toIsoDate(context.value.date) : null)
</script>

<PeriodGrid
  aria-label={context.labels.days}
  data-delivery-days=""
  columns={4}
  {...rest}
  options={context.dayOptions}
  bind:value={() => value, () => {}}
  onValueChange={(key: string | null) => context.pickDay(key)}
/>
