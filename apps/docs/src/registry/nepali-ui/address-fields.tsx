"use client"

import { loadLocalLevels } from "@nepali-ui/data"
import {
  AddressDistrict,
  AddressField,
  type AddressFieldName,
  type AddressFieldsProps,
  AddressFields as AddressFieldsRoot,
  AddressLabel,
  AddressLandmark,
  AddressMunicipality,
  AddressPostalCode,
  AddressProvince,
  AddressTole,
  AddressWard,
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

export type StyledAddressFieldsProps = Omit<AddressFieldsProps, "children"> & {
  /** Adds the postal code field. Default `false`. */
  showPostalCode?: boolean
}

/**
 * A styled Nepali address form: province, district, municipality and ward cascade, then tole and
 * landmark. Municipalities and wards are selects, from the 753 local levels in @nepali-ui/data,
 * loaded per province; pass `localLevels={undefined}` to type them instead. It's your file now:
 * reorder fields, drop the landmark, or change the grid.
 */
export function AddressFields({
  className,
  showPostalCode = false,
  localLevels = loadLocalLevels,
  ...props
}: StyledAddressFieldsProps) {
  return (
    <AddressFieldsRoot
      className={cn("grid gap-4 sm:grid-cols-2", className as string | undefined)}
      localLevels={localLevels}
      {...props}
    >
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
      <Field field="landmark" className={showPostalCode ? undefined : "sm:col-span-2"}>
        <AddressLandmark className={control} />
      </Field>
      {showPostalCode && (
        <Field field="postalCode">
          <AddressPostalCode className={control} />
        </Field>
      )}
    </AddressFieldsRoot>
  )
}
