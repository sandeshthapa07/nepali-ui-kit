"use client"

import {
  checkId,
  ID_RULES,
  type IdCheck,
  type IdRule,
  type Lang,
  type NepalIdKind,
} from "@nepali-ui/core"
import { ID_PLACEHOLDERS, idInputState } from "@nepali-ui/primitives"
import { Input } from "@ui-sdk/react/input"
import * as React from "react"
import { dataAttrs, useControllable } from "../internal"
import { useNepaliUI } from "../provider"

export type NepaliIdInputProps = Omit<
  React.ComponentProps<typeof Input>,
  "value" | "defaultValue" | "onValueChange" | "name"
> & {
  /** Which number: `"pan"`, `"vat"`, `"citizenship"`, `"nid"` or `"passport"`. */
  kind: NepalIdKind
  /** The cleaned value, like `"123456789"`. Pass it to control the field. */
  value?: string
  defaultValue?: string
  /** Runs on each edit with the cleaned value and whether it's complete and valid. */
  onValueChange?: (value: string, check: IdCheck) => void
  /** Your own rule, replacing the built-in one for `kind`. */
  rule?: IdRule
  /** Submits the cleaned value under this name, through a hidden input. */
  name?: string
  /** Script of digits shown. Default `"en"`, as IDs are written on documents. */
  digits?: Lang
}

/**
 * A field for a Nepali ID or tax number. It cleans what's typed (Nepali digits become ASCII,
 * passports go upper case), formats it as it's written (NID: 123-456-789-0), and marks a
 * full-length value that isn't valid with `aria-invalid`.
 *
 * ```tsx
 * <NepaliIdInput kind="pan" name="pan" onValueChange={(value, { valid }) => setPan(valid ? value : null)} />
 * ```
 */
export function NepaliIdInput({
  kind,
  value: valueProp,
  defaultValue = "",
  onValueChange,
  rule = ID_RULES[kind],
  name,
  digits = "en",
  onBlur,
  ...props
}: NepaliIdInputProps) {
  useNepaliUI()
  const [value, setValue] = useControllable<string>(valueProp, defaultValue, undefined)
  const [touched, setTouched] = React.useState(false)
  const state = idInputState(kind, value, { touched, rule, digits })
  return (
    <>
      <Input
        inputMode={rule.inputMode}
        autoComplete="off"
        spellCheck={false}
        placeholder={ID_PLACEHOLDERS[kind]}
        aria-invalid={state.invalid ? true : undefined}
        {...dataAttrs({ "nepali-id-input": kind, invalid: state.invalid, valid: state.valid })}
        {...props}
        value={state.shown}
        onValueChange={(text) => {
          const next = checkId(kind, text, rule)
          setTouched(false)
          setValue(next.value)
          onValueChange?.(next.value, next)
        }}
        onBlur={(event) => {
          setTouched(true)
          onBlur?.(event)
        }}
      />
      {name ? <input type="hidden" name={name} value={state.value} /> : null}
    </>
  )
}

type AliasProps = Omit<NepaliIdInputProps, "kind">

/** A PAN field: 9 digits. */
export const PANInput = (props: AliasProps) => <NepaliIdInput kind="pan" {...props} />
/** A VAT number field: the business's 9-digit PAN. */
export const VATInput = (props: AliasProps) => <NepaliIdInput kind="vat" {...props} />
/** A citizenship certificate number field. */
export const CitizenshipNumberInput = (props: AliasProps) => (
  <NepaliIdInput kind="citizenship" {...props} />
)
/** A National Identity Number field: 10 digits, shown 123-456-789-0. */
export const NationalIdInput = (props: AliasProps) => <NepaliIdInput kind="nid" {...props} />
/** A passport number field. */
export const PassportInput = (props: AliasProps) => <NepaliIdInput kind="passport" {...props} />
