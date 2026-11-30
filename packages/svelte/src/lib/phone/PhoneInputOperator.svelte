<!--
@component
The operator of a mobile number, like "Ncell". Only present when the prefix names one.
-->
<script lang="ts">
import { phoneInput } from "@nepali-ui/primitives"
import { Part, type PartProps, usePart } from "@ui-sdk/svelte/primitive"

type State = { operator: string | null; name: string | null }
let { children, ...rest }: PartProps<"span", State> = $props()
const operator = usePart(phoneInput, "operator")
</script>

{#snippet fallback(state: State)}{state.name}{/snippet}

{#if operator.present}
  <Part tag="span" part={operator} props={{ ...rest, children: children ?? fallback }} />
{/if}
