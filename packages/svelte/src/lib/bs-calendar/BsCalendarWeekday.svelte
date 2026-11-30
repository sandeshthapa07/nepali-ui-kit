<!--
@component
A weekday's column header. Shows its name unless it has content.
-->
<script lang="ts">
import { bsCalendar } from "@nepali-ui/primitives"
import { Part, type PartProps, usePart } from "@ui-sdk/svelte/primitive"

type State = { weekday: number; label: string; name: string }
let { index, children, ...rest }: PartProps<"th", State> & { index: number } = $props()
const weekday = usePart(bsCalendar, "weekday", () => ({ index }))
</script>

{#snippet fallback(state: State)}{state.label}{/snippet}

<Part tag="th" part={weekday} props={{ scope: "col", ...rest, children: children ?? fallback }} />
