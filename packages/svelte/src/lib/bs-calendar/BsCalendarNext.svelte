<!--
@component
Shows the month after.
-->
<script lang="ts">
import { bsCalendar } from "@nepali-ui/primitives"
import { Part, type PartProps, usePart } from "@ui-sdk/svelte/primitive"

type State = { month: string; disabled: boolean }
let { children, ...rest }: PartProps<"button", State> = $props()
const step = usePart(bsCalendar, "next")
</script>

{#snippet fallback()}›{/snippet}

<Part tag="button" part={step} props={{ ...rest, children: children ?? fallback }} />
