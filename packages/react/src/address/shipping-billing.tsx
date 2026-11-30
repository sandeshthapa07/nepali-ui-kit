"use client"

import type { Lang } from "@nepali-ui/core"
import { type Address, EMPTY_ADDRESS, type LocalLevelSource } from "@nepali-ui/data"
import type { PartProps } from "@ui-sdk/react/primitive"
import * as React from "react"
import { Part, useControllable } from "../internal"
import { useNepaliUI } from "../provider"
import { AddressFields, type AddressFieldsProps } from "./address-fields"

export interface ShippingBillingValue {
  shipping: Address
  /** Equal to `shipping` while `sameAsShipping` is on. */
  billing: Address
  sameAsShipping: boolean
}

export const EMPTY_SHIPPING_BILLING: Readonly<ShippingBillingValue> = {
  shipping: { ...EMPTY_ADDRESS },
  billing: { ...EMPTY_ADDRESS },
  sameAsShipping: true,
}

const LABELS: Record<Lang, { shipping: string; billing: string; same: string }> = {
  ne: { shipping: "ढुवानी ठेगाना", billing: "बिलिङ ठेगाना", same: "बिलिङ ठेगाना ढुवानी ठेगाना जस्तै" },
  en: {
    shipping: "Shipping address",
    billing: "Billing address",
    same: "Billing address is the same",
  },
}

type Context = {
  value: ShippingBillingValue
  setShipping: (shipping: Address) => void
  setBilling: (billing: Address) => void
  setSame: (same: boolean) => void
  name: string | undefined
  lang: Lang
  labels: { shipping: string; billing: string; same: string }
  shared: Pick<AddressFieldsProps, "localLevels" | "filter" | "disabled" | "readOnly">
}

const ShippingBillingContext = React.createContext<Context | null>(null)

function useShippingBilling(part: string): Context {
  const context = React.useContext(ShippingBillingContext)
  if (!context) throw new Error(`${part} must be used inside <ShippingBillingAddress>.`)
  return context
}

export type ShippingBillingAddressProps = Omit<
  PartProps<"div", ShippingBillingValue>,
  "defaultValue" | "onChange"
> & {
  value?: ShippingBillingValue
  defaultValue?: Partial<ShippingBillingValue>
  onValueChange?: (value: ShippingBillingValue) => void
  /** Prefixes the submitted names: `checkout` gives `checkout.shipping.provinceId`, `checkout.billing.…`. */
  name?: string
  lang?: Lang
  labels?: Partial<{ shipping: string; billing: string; same: string }>
  localLevels?: LocalLevelSource
  filter?: AddressFieldsProps["filter"]
  disabled?: boolean
  readOnly?: boolean
}

/**
 * A shipping address, a "billing is the same" checkbox, and a billing address that appears when
 * it's unchecked. Without children it renders those three in order.
 */
export function ShippingBillingAddress({
  value: valueProp,
  defaultValue,
  onValueChange,
  name,
  lang: langProp,
  labels,
  localLevels,
  filter,
  disabled,
  readOnly,
  children,
  ...props
}: ShippingBillingAddressProps) {
  const settings = useNepaliUI()
  const lang = langProp ?? settings.lang
  const [value, setValue] = useControllable(
    valueProp,
    { ...EMPTY_SHIPPING_BILLING, ...defaultValue },
    onValueChange,
  )
  const ref = React.useRef(value)
  ref.current = value
  const update = (next: ShippingBillingValue) => {
    ref.current = next
    setValue(next)
  }
  const context: Context = {
    value,
    setShipping: (shipping) =>
      update({
        ...ref.current,
        shipping,
        billing: ref.current.sameAsShipping ? shipping : ref.current.billing,
      }),
    setBilling: (billing) => update({ ...ref.current, billing }),
    setSame: (same) =>
      update({
        ...ref.current,
        sameAsShipping: same,
        billing: same ? ref.current.shipping : { ...EMPTY_ADDRESS },
      }),
    name,
    lang,
    labels: { ...LABELS[lang], ...labels },
    shared: { localLevels, filter, disabled, readOnly },
  }
  const content =
    children === undefined ? (
      <>
        <ShippingAddress />
        <SameAsShipping />
        <BillingAddress />
      </>
    ) : (
      children
    )
  return (
    <ShippingBillingContext.Provider value={context}>
      {Part({
        tag: "div",
        slot: "shipping-billing-address",
        state: value,
        attrs: { "data-same": value.sameAsShipping ? "" : undefined },
        props: { ...props, children: content },
      })}
    </ShippingBillingContext.Provider>
  )
}

type SectionProps = Omit<
  AddressFieldsProps,
  "value" | "defaultValue" | "onValueChange" | "name"
> & {
  /**
   * The fieldset's legend: content, a function of the default label to wrap or style it, or `null`
   * for none. Default: "Shipping address" or "Billing address" in `lang`.
   */
  legend?: React.ReactNode | ((label: string) => React.ReactNode)
}

function Section({
  context,
  kind,
  legend,
  props,
}: {
  context: Context
  kind: "shipping" | "billing"
  legend: SectionProps["legend"]
  props: Omit<SectionProps, "legend">
}) {
  return (
    <fieldset data-slot={`${kind}-address`} disabled={context.shared.disabled}>
      {legend === null ? null : (
        <legend data-slot="address-legend">
          {typeof legend === "function"
            ? legend(context.labels[kind])
            : (legend ?? context.labels[kind])}
        </legend>
      )}
      <AddressFields
        lang={context.lang}
        {...context.shared}
        {...props}
        name={context.name ? `${context.name}.${kind}` : kind}
        value={context.value[kind]}
        onValueChange={kind === "shipping" ? context.setShipping : context.setBilling}
      />
    </fieldset>
  )
}

/** The shipping address: a fieldset with a legend and `AddressFields`, which takes its props. */
export function ShippingAddress({ legend, ...props }: SectionProps) {
  const context = useShippingBilling("ShippingAddress")
  return Section({ context, kind: "shipping", legend, props })
}

/** The billing address. Renders nothing while "same as shipping" is on. */
export function BillingAddress({ legend, ...props }: SectionProps) {
  const context = useShippingBilling("BillingAddress")
  if (context.value.sameAsShipping) return null
  return Section({ context, kind: "billing", legend, props })
}

/** The "billing address is the same" checkbox, with its label unless it has children. */
export function SameAsShipping({ children, ...props }: PartProps<"label", { checked: boolean }>) {
  const context = useShippingBilling("SameAsShipping")
  const checked = context.value.sameAsShipping
  return Part({
    tag: "label",
    slot: "same-as-shipping",
    state: { checked },
    attrs: { "data-checked": checked ? "" : undefined },
    props: {
      ...props,
      children: (
        <>
          <input
            type="checkbox"
            data-slot="same-as-shipping-checkbox"
            name={context.name ? `${context.name}.sameAsShipping` : "sameAsShipping"}
            checked={checked}
            disabled={context.shared.disabled}
            onChange={(event) => context.setSame(event.target.checked)}
          />
          {typeof children === "function"
            ? children({ checked })
            : (children ?? context.labels.same)}
        </>
      ),
    },
  })
}
