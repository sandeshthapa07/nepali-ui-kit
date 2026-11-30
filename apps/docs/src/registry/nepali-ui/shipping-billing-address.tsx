"use client"

import { loadLocalLevels } from "@nepali-ui/data"
import {
  AddressDistrict,
  AddressField,
  type AddressFieldName,
  AddressLabel,
  AddressLandmark,
  AddressMunicipality,
  AddressProvince,
  AddressTole,
  AddressWard,
  BillingAddress,
  SameAsShipping,
  ShippingAddress,
  type ShippingBillingAddressProps,
  ShippingBillingAddress as ShippingBillingRoot,
} from "@nepali-ui/react/address"
import type * as React from "react"
import { cn } from "@/lib/utils"

const control = cn(
  "h-9 w-full min-w-0 rounded-md border bg-background px-3 text-sm shadow-xs outline-none",
  "focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50",
)

function Field({
  field,
  className,
  children,
}: {
  field: AddressFieldName
  className?: string
  children: React.ReactNode
}) {
  return (
    <AddressField field={field} className={cn("flex flex-col gap-1.5", className)}>
      <AddressLabel field={field} className="text-sm font-medium" />
      {children}
    </AddressField>
  )
}

/** The fields of one address, laid out once for both sections. */
function Fields() {
  return (
    <>
      <Field field="province">
        <AddressProvince className={control} />
      </Field>
      <Field field="district">
        <AddressDistrict className={control} />
      </Field>
      <Field field="municipality">
        <AddressMunicipality className={control} />
      </Field>
      <Field field="ward">
        <AddressWard className={control} />
      </Field>
      <Field field="tole" className="sm:col-span-2">
        <AddressTole className={control} />
      </Field>
      <Field field="landmark" className="sm:col-span-2">
        <AddressLandmark className={control} />
      </Field>
    </>
  )
}

const section = "grid gap-4 sm:grid-cols-2"
const legend = "mb-3 text-base font-semibold"

/**
 * Styled checkout addresses: shipping, a "billing is the same" checkbox, and billing when it's
 * unchecked. It's your file now.
 */
export function ShippingBillingAddress({
  className,
  localLevels = loadLocalLevels,
  ...props
}: Omit<ShippingBillingAddressProps, "children">) {
  return (
    <ShippingBillingRoot
      className={cn("flex flex-col gap-6", className as string | undefined)}
      localLevels={localLevels}
      {...props}
    >
      <ShippingAddress
        className={section}
        legend={(label) => <span className={legend}>{label}</span>}
      >
        <Fields />
      </ShippingAddress>
      <SameAsShipping className="flex cursor-pointer items-center gap-2 text-sm [&_input]:size-4 [&_input]:accent-primary" />
      <BillingAddress
        className={section}
        legend={(label) => <span className={legend}>{label}</span>}
      >
        <Fields />
      </BillingAddress>
    </ShippingBillingRoot>
  )
}
