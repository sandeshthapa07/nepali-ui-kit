<!--
@component
The slots of the picked day, a PeriodGrid. Disabled until a day is picked.
-->
<script lang="ts">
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
const context = useSlots("DeliverySlots")
</script>

<PeriodGrid
  aria-label={context.labels.slots}
  data-delivery-slots=""
  columns={3}
  {...rest}
  options={context.slotOptions}
  bind:value={() => context.value?.slot ?? null, () => {}}
  onValueChange={(key: string | null) => context.pickSlot(key)}
/>
