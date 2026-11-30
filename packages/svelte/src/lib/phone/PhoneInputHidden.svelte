<!--
@component
A hidden input that submits `+977…` under the field's `name`, empty until the number is valid.
-->
<script lang="ts">
import { phoneInput } from "@nepali-ui/primitives"
import { Part, usePart } from "@ui-sdk/svelte/primitive"

const hidden = usePart(phoneInput, "hidden")
</script>

{#if hidden.present}
  <Part tag="input" part={hidden} props={{}} />
{/if}
