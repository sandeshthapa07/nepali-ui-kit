<!--
@component
An amount of rupees in words, for invoices and cheques: `<AmountInWords value={1500.5} />` →
"एक हजार पाँच सय रुपैयाँ पचास पैसा मात्र". Empty for negative or invalid amounts.
-->
<script lang="ts">
import { amountInWords, type Lang } from "@nepali-ui/core"
import type { PartProps } from "@ui-sdk/svelte/primitive"
import Plain from "../internal/Plain.svelte"
import { useNepaliUI } from "../provider.js"

let {
  value,
  lang,
  only = true,
  numberWords,
  ...rest
}: PartProps<"span", { value: number; text: string }, "children" | "lang"> & {
  value: number
  lang?: Lang
  /** Ends with "Only" / "मात्र". Default `true`. */
  only?: boolean
  /** Your own Nepali words for 0–99. */
  numberWords?: readonly string[]
} = $props()

const settings = useNepaliUI()
const text = $derived.by(() => {
  try {
    return amountInWords(value, {
      lang: lang ?? settings.lang,
      only,
      ...(numberWords ? { numberWords } : {}),
    })
  } catch {
    return ""
  }
})
</script>

{#snippet content()}{text}{/snippet}

<Plain
  tag="span"
  slot="amount-in-words"
  state={{ value, text }}
  props={{ ...rest, children: content }}
/>
