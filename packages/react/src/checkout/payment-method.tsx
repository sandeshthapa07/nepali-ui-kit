"use client"

import type { Lang } from "@nepali-ui/core"
import type { PartProps } from "@ui-sdk/react/primitive"
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio"
import * as React from "react"
import { Part, useControllable } from "../internal"
import { useNepaliUI } from "../provider"

/** A way to pay. Bring your own `icon`: this package ships no payment brands' logos. */
export interface PaymentMethod {
  id: string
  label: string
  description?: string
  icon?: React.ReactNode
  disabled?: boolean
}

export type PaymentMethodId = "esewa" | "khalti" | "connectips" | "fonepay" | "card" | "cod"

const NAMES: Record<PaymentMethodId, Record<Lang, { label: string; description: string }>> = {
  esewa: {
    ne: { label: "ई-सेवा", description: "ई-सेवा वालेटबाट तिर्नुहोस्" },
    en: { label: "eSewa", description: "Pay from your eSewa wallet" },
  },
  khalti: {
    ne: { label: "खल्ती", description: "खल्ती वालेटबाट तिर्नुहोस्" },
    en: { label: "Khalti", description: "Pay from your Khalti wallet" },
  },
  connectips: {
    ne: { label: "कनेक्ट आईपीएस", description: "बैंक खाताबाट सिधै" },
    en: { label: "connectIPS", description: "Straight from your bank account" },
  },
  fonepay: {
    ne: { label: "फोनपे QR", description: "बैंकको एपले QR स्क्यान गर्नुहोस्" },
    en: { label: "Fonepay QR", description: "Scan the QR with your bank's app" },
  },
  card: {
    ne: { label: "कार्ड", description: "डेबिट वा क्रेडिट कार्ड" },
    en: { label: "Card", description: "Debit or credit card" },
  },
  cod: {
    ne: { label: "डेलिभरीमा भुक्तानी", description: "सामान पाउँदा नगद तिर्नुहोस्" },
    en: { label: "Cash on delivery", description: "Pay cash when it arrives" },
  },
}

/** Ready-made methods with names in `lang`; add `icon`s and drop the ones you don't offer. */
export function getPaymentMethods(
  lang: Lang = "ne",
  ids: readonly PaymentMethodId[] = ["esewa", "khalti", "connectips", "fonepay", "card", "cod"],
): PaymentMethod[] {
  return ids.map((id) => ({ id, ...NAMES[id][lang] }))
}

const MethodsContext = React.createContext<readonly PaymentMethod[] | null>(null)

export type PaymentMethodSelectProps = Omit<
  React.ComponentProps<typeof RadioGroup>,
  "value" | "defaultValue" | "onValueChange" | "children"
> & {
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null) => void
  /** The methods offered. Default: `getPaymentMethods(lang)`. */
  methods?: readonly PaymentMethod[]
  lang?: Lang
  /** Your own layout; default one `PaymentMethodOption` per method. */
  children?: React.ReactNode | ((methods: readonly PaymentMethod[]) => React.ReactNode)
}

/**
 * Choose how to pay: eSewa, Khalti, connectIPS, Fonepay, card or cash on delivery, as cards in a
 * ui-sdk RadioGroup (one tab stop, arrow keys, `name` submits the id). This is the choice only;
 * starting the payment is your server's job.
 */
export function PaymentMethodSelect({
  value,
  defaultValue = null,
  onValueChange,
  methods,
  lang,
  children,
  ...props
}: PaymentMethodSelectProps) {
  const settings = useNepaliUI()
  const list = methods ?? getPaymentMethods(lang ?? settings.lang)
  const [current, setCurrent] = useControllable(value, defaultValue, onValueChange)
  return (
    <MethodsContext.Provider value={list}>
      <RadioGroup
        data-payment-method-select=""
        {...props}
        value={current}
        onValueChange={(next) => setCurrent(next)}
      >
        {typeof children === "function"
          ? children(list)
          : (children ??
            list.map((method) => <PaymentMethodOption key={method.id} method={method} />))}
      </RadioGroup>
    </MethodsContext.Provider>
  )
}

type OptionState = { method: PaymentMethod }

/**
 * One method as a clickable card: a label holding the radio, icon, name and description.
 * Children replace the content after the radio. Style the card from the radio inside it, like
 * `:has([data-checked])`.
 */
export function PaymentMethodOption({
  method,
  children,
  ...props
}: PartProps<"label", OptionState> & { method: PaymentMethod }) {
  if (!React.useContext(MethodsContext)) {
    throw new Error("PaymentMethodOption must be used inside <PaymentMethodSelect>.")
  }
  return Part({
    tag: "label",
    slot: "payment-method",
    state: { method },
    attrs: {
      "data-method": method.id,
      "data-disabled": method.disabled ? "" : undefined,
    },
    props: {
      ...props,
      children: (
        <>
          <Radio value={method.id} disabled={method.disabled} data-payment-method-radio="">
            <RadioIndicator />
          </Radio>
          {children === undefined ? (
            <>
              {method.icon ? <span data-slot="payment-method-icon">{method.icon}</span> : null}
              <span data-slot="payment-method-text">
                <span data-slot="payment-method-label">{method.label}</span>
                {method.description ? (
                  <span data-slot="payment-method-description">{method.description}</span>
                ) : null}
              </span>
            </>
          ) : typeof children === "function" ? (
            children({ method })
          ) : (
            children
          )}
        </>
      ),
    },
  })
}
