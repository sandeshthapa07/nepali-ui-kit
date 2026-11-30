<!--
@component
A grid of periods to pick one from, with one tab stop and arrow keys by option and by row.
Bind `value`. Its content can be a snippet of each option, with a PeriodGridOption.
-->
<script lang="ts">
import { type PeriodOption, periodGrid } from "@nepali-ui/primitives"
import { Part, type PartProps, usePart, usePrimitive } from "@ui-sdk/svelte/primitive"
import { type Snippet, setContext } from "svelte"
import PeriodGridOption from "./PeriodGridOption.svelte"

let {
  value = $bindable(),
  defaultValue,
  onValueChange,
  options = [],
  columns,
  disabled,
  readOnly,
  option,
  ...rest
}: Omit<PartProps<"div", { value: string | null; disabled: boolean }>, "children"> & {
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  options?: readonly PeriodOption[]
  columns?: number
  disabled?: boolean
  readOnly?: boolean
  /** Renders each option yourself, with a PeriodGridOption. */
  option?: Snippet<[PeriodOption]>
} = $props()

const id = $props.id()
const handle = usePrimitive(periodGrid, () => ({
  id,
  get value() {
    return value
  },
  defaultValue,
  onValueChange: (next: string | null, details: { canceled: boolean }) => {
    onValueChange?.(next)
    if (!details.canceled) value = next
  },
  options,
  columns,
  disabled,
  readOnly,
}))
setContext(periodGrid, handle)
const root = usePart(handle, "root")
</script>

{#snippet items()}
  {#each options as item (item.value)}
    {#if option}
      {@render option(item)}
    {:else}
      <PeriodGridOption value={item.value} />
    {/if}
  {/each}
{/snippet}

<Part tag="div" part={root} props={{ ...rest, children: items }} />
