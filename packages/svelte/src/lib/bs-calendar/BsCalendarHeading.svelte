<!--
@component
The month shown, like "मंसिर २०८३". Its content receives the state, with `label` and `adLabel`.
-->
<script lang="ts">
import { bsCalendar } from "@nepali-ui/primitives"
import { Part, type PartProps, usePart } from "@ui-sdk/svelte/primitive"

type State = { month: string; label: string; adLabel: string }
let { children, ...rest }: PartProps<"h2", State> = $props()
const heading = usePart(bsCalendar, "heading")
</script>

{#snippet fallback(state: State)}{state.label}{/snippet}

<Part tag="h2" part={heading} props={{ ...rest, children: children ?? fallback }} />
