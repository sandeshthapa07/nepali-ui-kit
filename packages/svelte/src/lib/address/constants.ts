import { EMPTY_ADDRESS } from "@nepali-ui/data"
import type { ShippingBillingValue } from "@nepali-ui/primitives"

/** An empty shipping and billing pair, with billing following shipping. */
export const EMPTY_SHIPPING_BILLING: Readonly<ShippingBillingValue> = {
  shipping: { ...EMPTY_ADDRESS },
  billing: { ...EMPTY_ADDRESS },
  sameAsShipping: true,
}
