<!--
@component
Formats an amount for display outside a field: `<NPRAmount value={150000} />` → रु १,५०,०००.
-->
<script lang="ts">
import { formatNpr, type Grouping, type Lang } from "@nepali-ui/core"
import type { PartProps } from "@ui-sdk/svelte/primitive"
import Plain from "../internal/Plain.svelte"
import { useNepaliUI } from "../provider.js"

let {
  value,
  digits,
  symbol,
  decimals = 2,
  trimZeroDecimals = true,
  grouping = "lakh",
  ...rest
}: PartProps<"span", { value: number }, "children"> & {
  value: number
  digits?: Lang
  symbol?: string
  decimals?: number
  trimZeroDecimals?: boolean
  grouping?: Grouping
} = $props()

const settings = useNepaliUI()
const text = $derived(
  formatNpr(value, {
    digits: digits ?? settings.digits,
    symbol: symbol ?? (settings.lang === "ne" ? "रु" : "Rs."),
    decimals,
    trimZeroDecimals,
    grouping,
  }),
)
</script>

{#snippet content()}{text}{/snippet}

<Plain tag="span" slot="npr-amount" state={{ value }} props={{ ...rest, children: content }} />
