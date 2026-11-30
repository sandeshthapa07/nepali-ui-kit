<!--
@component
Choose how to pay: eSewa, Khalti, connectIPS, Fonepay, card or cash on delivery, as cards in a
ui-sdk RadioGroup (one tab stop, arrow keys, `name` submits the id). Bind `value`, the method's id.
Content is a snippet of the methods, for your own layout of PaymentMethodOption.
-->
<script lang="ts">
import type { Lang } from "@nepali-ui/core"
import { getPaymentMethods } from "@nepali-ui/primitives"
import { RadioGroup } from "@ui-sdk/svelte/radio"
import { type ComponentProps, type Snippet, untrack } from "svelte"
import type { Without } from "../internal/types.js"
import { useNepaliUI } from "../provider.js"
import { type PaymentMethod, provideMethods } from "./context.js"
import PaymentMethodOption from "./PaymentMethodOption.svelte"

let {
  value = $bindable(),
  defaultValue = null,
  onValueChange,
  methods,
  lang,
  children,
  ...rest
}: Without<
  ComponentProps<typeof RadioGroup>,
  "value" | "defaultValue" | "onValueChange" | "children" | "lang"
> & {
  /** The picked method's id. Bind it to control the choice. */
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /** The methods offered. Default: `getPaymentMethods(lang)`. */
  methods?: readonly PaymentMethod[]
  lang?: Lang
  /** Your own layout, from the methods; default one PaymentMethodOption per method. */
  children?: Snippet<[readonly PaymentMethod[]]>
} = $props()

const settings = useNepaliUI()
const list = $derived<readonly PaymentMethod[]>(methods ?? getPaymentMethods(lang ?? settings.lang))
// The starting value: read once, on purpose.
let inner = $state<string | null>(untrack(() => defaultValue))
const current = $derived(value === undefined ? inner : value)

function pick(next: string | null) {
  onValueChange?.(next)
  if (value === undefined) inner = next
  else value = next
}

provideMethods({
  get list() {
    return list
  },
})
</script>

<RadioGroup
  data-payment-method-select=""
  {...rest}
  bind:value={() => current, () => {}}
  onValueChange={(next: string | null) => pick(next)}
>
  {#if children}
    {@render children(list)}
  {:else}
    {#each list as method (method.id)}
      <PaymentMethodOption {method} />
    {/each}
  {/if}
</RadioGroup>
