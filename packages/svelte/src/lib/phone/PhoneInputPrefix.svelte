<!--
@component
The country code: `+977` unless it has content.
-->
<script lang="ts">
import { phoneInput } from "@nepali-ui/primitives"
import { Part, type PartProps, usePart } from "@ui-sdk/svelte/primitive"

let { children, ...rest }: PartProps<"span"> = $props()
const prefix = usePart(phoneInput, "prefix")
</script>

{#snippet fallback()}+977{/snippet}

<Part tag="span" part={prefix} props={{ ...rest, children: children ?? fallback }} />
