<!--
@component
A shipping address, a "billing is the same" checkbox, and a billing address that appears when it's
unchecked. Bind `value`, `{ shipping, billing, sameAsShipping }`. Without content it renders those
three in order.
-->
<script lang="ts">
import type { Lang } from "@nepali-ui/core"
import { type Address, EMPTY_ADDRESS, type LocalLevelSource } from "@nepali-ui/data"
import {
  type AddressFilter,
  SHIPPING_BILLING_LABELS,
  type ShippingBillingValue,
  withSameAsShipping,
  withShipping,
} from "@nepali-ui/primitives"
import type { PartProps } from "@ui-sdk/svelte/primitive"
import { untrack } from "svelte"
import Plain from "../internal/Plain.svelte"
import { useNepaliUI } from "../provider.js"
import BillingAddress from "./BillingAddress.svelte"
import { provideShippingBilling } from "./context.js"
import SameAsShipping from "./SameAsShipping.svelte"
import ShippingAddress from "./ShippingAddress.svelte"

let {
  value = $bindable(),
  defaultValue,
  onValueChange,
  name,
  lang,
  labels,
  localLevels,
  filter,
  disabled,
  readOnly,
  children,
  ...rest
}: PartProps<
  "div",
  ShippingBillingValue,
  "value" | "defaultValue" | "name" | "lang" | "disabled" | "readonly" | "filter"
> & {
  value?: ShippingBillingValue
  defaultValue?: Partial<ShippingBillingValue>
  onValueChange?: (value: ShippingBillingValue) => void
  /** Prefixes the submitted names: `checkout` gives `checkout.shipping.provinceId`, `checkout.billing.…`. */
  name?: string
  lang?: Lang
  labels?: Partial<{ shipping: string; billing: string; same: string }>
  localLevels?: LocalLevelSource
  filter?: AddressFilter
  disabled?: boolean
  readOnly?: boolean
} = $props()

const settings = useNepaliUI()
const language = $derived(lang ?? settings.lang)
// The starting value: read once, on purpose.
let inner = $state.raw<ShippingBillingValue>(
  untrack(() => ({
    shipping: { ...EMPTY_ADDRESS },
    billing: { ...EMPTY_ADDRESS },
    sameAsShipping: true,
    ...defaultValue,
  })),
)
const current = $derived(value ?? inner)
const mergedLabels = $derived({ ...SHIPPING_BILLING_LABELS[language], ...labels })

const shared = $derived({
  ...(localLevels ? { localLevels } : {}),
  ...(filter ? { filter } : {}),
  ...(disabled !== undefined ? { disabled } : {}),
  ...(readOnly !== undefined ? { readOnly } : {}),
})

function update(next: ShippingBillingValue) {
  onValueChange?.(next)
  if (value === undefined) inner = next
  else value = next
}

provideShippingBilling({
  get value() {
    return current
  },
  setShipping: (shipping: Address) => update(withShipping(current, shipping)),
  setBilling: (billing: Address) => update({ ...current, billing }),
  setSame: (same: boolean) => update(withSameAsShipping(current, same, EMPTY_ADDRESS)),
  get name() {
    return name
  },
  get lang() {
    return language
  },
  get labels() {
    return mergedLabels
  },
  get shared() {
    return shared
  },
})
</script>

{#snippet fallback()}
  <ShippingAddress />
  <SameAsShipping />
  <BillingAddress />
{/snippet}

<Plain
  tag="div"
  slot="shipping-billing-address"
  state={current}
  attrs={{ "data-same": current.sameAsShipping ? "" : undefined }}
  props={{ ...rest, children: children ?? fallback }}
/>
