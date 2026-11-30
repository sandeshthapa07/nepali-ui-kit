<!--
@component
One period. Shows its label unless it has content, which receives the option's state.
-->
<script lang="ts">
import { type PeriodOption, periodGrid } from "@nepali-ui/primitives"
import { Part, type PartProps, usePart } from "@ui-sdk/svelte/primitive"

type State = {
  option: PeriodOption | undefined
  selected: boolean
  disabled: boolean
  current: boolean
}
let { value, children, ...rest }: PartProps<"button", State, "value"> & { value: string } = $props()
const item = usePart(periodGrid, "option", () => ({ value }))
</script>

{#snippet fallback(state: State)}{state.option?.label ?? ""}{/snippet}

<Part tag="button" part={item} props={{ type: "button", ...rest, children: children ?? fallback }} />
