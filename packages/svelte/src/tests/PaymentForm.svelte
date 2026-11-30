<script lang="ts">
import { PaymentMethodSelect } from "../lib/index.js"

let {
  onValueChange,
  icons = false,
}: { onValueChange?: (value: string | null) => void; icons?: boolean } = $props()
</script>

{#snippet esewa()}<img alt="" src="/esewa.svg" />{/snippet}

<form>
  {#if icons}
    <PaymentMethodSelect
      methods={[
        { id: "esewa", label: "eSewa", icon: esewa },
        { id: "cod", label: "COD", disabled: true },
      ]}
    />
  {:else}
    <PaymentMethodSelect lang="en" name="payment" {onValueChange} />
  {/if}
</form>
