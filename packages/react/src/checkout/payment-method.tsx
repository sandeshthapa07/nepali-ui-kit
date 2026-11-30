"use client"

import type { Lang } from "@nepali-ui/core"
import {
  getPaymentMethods,
  type PaymentMethodId,
  type PaymentMethodInfo,
} from "@nepali-ui/primitives"
import type { PartProps } from "@ui-sdk/react/primitive"
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/react/radio"
import * as React from "react"
import { Part, useControllable } from "../internal"
import { useNepaliUI } from "../provider"

/** A way to pay. Bring your own `icon`: this package ships no payment brands' logos. */
export interface PaymentMethod extends PaymentMethodInfo {
  icon?: React.ReactNode
}

export { getPaymentMethods, type PaymentMethodId }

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
