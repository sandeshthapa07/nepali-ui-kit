import type { Lang } from "@nepali-ui/core"
import type { Address, District, LocalLevel, LocalLevelSource, Province } from "@nepali-ui/data"
import type {
  AddressFieldName,
  AddressFilter,
  AddressLabels,
  ShippingBillingValue,
} from "@nepali-ui/primitives"
import type { Input } from "@ui-sdk/svelte/input"
import { type ComponentProps, getContext, setContext } from "svelte"
import type { Without } from "../internal/types.js"

export interface AddressContext {
  readonly value: Address
  set(patch: Partial<Address>): void
  readonly labels: AddressLabels
  readonly lang: Lang
  readonly ids: Record<AddressFieldName, string>
  fieldName(field: AddressFieldName): string | undefined
  readonly provinces: readonly Province[]
  readonly districts: District[]
  readonly levels: readonly LocalLevel[] | null
  readonly loading: boolean
  readonly hasSource: boolean
  readonly disabled: boolean
  readonly readOnly: boolean
}

/** What an address select's snippets receive. */
export type AddressSelectState = {
  field: AddressFieldName
  value: string
  options: { value: string; label: string }[]
  empty: boolean
}

/** The props of an address text field: a ui-sdk Input's, less its value. */
export type AddressTextProps = Without<
  ComponentProps<typeof Input>,
  "value" | "defaultValue" | "onValueChange"
>

const KEY = Symbol("address-fields")

export function provideAddress(context: AddressContext): void {
  setContext(KEY, context)
}

export function useAddress(part: string): AddressContext {
  const context = getContext<AddressContext | undefined>(KEY)
  if (!context) throw new Error(`${part} must be used inside <AddressFields>.`)
  return context
}

// Shipping and billing

/** The `AddressFields` settings a shipping and billing pair shares between its two addresses. */
export interface SharedAddressSettings {
  localLevels?: LocalLevelSource
  filter?: AddressFilter
  disabled?: boolean
  readOnly?: boolean
}

export interface ShippingBillingContext {
  readonly value: ShippingBillingValue
  setShipping(shipping: Address): void
  setBilling(billing: Address): void
  setSame(same: boolean): void
  readonly name: string | undefined
  readonly lang: Lang
  readonly labels: { shipping: string; billing: string; same: string }
  readonly shared: SharedAddressSettings
}

const SHIPPING = Symbol("shipping-billing-address")

export function provideShippingBilling(context: ShippingBillingContext): void {
  setContext(SHIPPING, context)
}

export function useShippingBilling(part: string): ShippingBillingContext {
  const context = getContext<ShippingBillingContext | undefined>(SHIPPING)
  if (!context) throw new Error(`${part} must be used inside <ShippingBillingAddress>.`)
  return context
}
