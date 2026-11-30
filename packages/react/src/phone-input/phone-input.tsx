"use client"

import {
  type PhoneInputPrimitiveOptions,
  type PhoneStatus,
  phoneInput,
  phoneInputSettings,
  phoneStatus,
} from "@nepali-ui/primitives"
import type { ChangeDetails } from "@ui-sdk/core"
import { Input, type InputValueChangeReason } from "@ui-sdk/react/input"
import {
  type PartProps,
  type PrimitiveHandle,
  usePart,
  usePrimitive,
} from "@ui-sdk/react/primitive"
import * as React from "react"
import { useNepaliUI } from "../provider"

type Handle = PrimitiveHandle<typeof phoneInput>

type PhoneContextValue = {
  handle: Handle
  value: string
  status: PhoneStatus
  setValue: (value: string, details: ChangeDetails<InputValueChangeReason>) => void
  disabled: boolean
  readOnly: boolean
  required: boolean
}

const PhoneContext = React.createContext<PhoneContextValue | null>(null)

function usePhone(part: string): PhoneContextValue {
  const context = React.useContext(PhoneContext)
  if (!context) throw new Error(`${part} must be used inside <PhoneInput>.`)
  return context
}

export type PhoneInputProps = Omit<PhoneInputPrimitiveOptions, "value"> &
  Omit<PartProps<"div", PhoneStatus & { value: string }>, "defaultValue" | "onChange"> & {
    /** What the field holds, as typed. Pass it to control the field. */
    value?: string
    /** What the field starts with, when uncontrolled. */
    defaultValue?: string
    /** Runs on every edit with the text as typed. `details.cancel()` keeps the old text. */
    onValueChange?: (value: string, details: ChangeDetails<InputValueChangeReason>) => void
    /** Runs after each accepted edit with what the number is: its type, operator, `+977` form and whether it's valid. */
    onStatusChange?: (status: PhoneStatus) => void
    disabled?: boolean
    readOnly?: boolean
    required?: boolean
  }

/**
 * A Nepali phone number field: +977, mobile and landline numbers, Nepali or English digits, and
 * the operator from the prefix. Without children it renders the prefix, the field and the
 * operator badge.
 *
 * ```tsx
 * <PhoneInput name="phone" allow={["mobile"]} onStatusChange={(s) => setValid(s.valid)} />
 * ```
 */
export function PhoneInput({
  value,
  defaultValue = "",
  onValueChange,
  onStatusChange,
  allow,
  operators,
  operatorNames,
  lang,
  name,
  disabled = false,
  readOnly = false,
  required = false,
  children,
  ...props
}: PhoneInputProps) {
  const settings = useNepaliUI()
  const [inner, setInner] = React.useState(defaultValue)
  const current = value ?? inner
  const options = {
    value: current,
    allow,
    operators,
    operatorNames,
    lang: lang ?? settings.lang,
    name,
  }
  const handle = usePrimitive(phoneInput, options)
  // biome-ignore lint/correctness/useExhaustiveDependencies: recomputed only when an input to it changes.
  const status = React.useMemo(
    () => phoneStatus(phoneInputSettings(options)),
    [current, allow, operators, operatorNames, options.lang, name],
  )

  const onValueChangeRef = React.useRef(onValueChange)
  const onStatusChangeRef = React.useRef(onStatusChange)
  onValueChangeRef.current = onValueChange
  onStatusChangeRef.current = onStatusChange
  const controlled = value !== undefined
  const setValue = React.useCallback(
    (next: string, details: ChangeDetails<InputValueChangeReason>) => {
      onValueChangeRef.current?.(next, details)
      if (details.canceled) return
      if (!controlled) setInner(next)
    },
    [controlled],
  )

  // Report the status once per new value, after the render that shows it.
  const reported = React.useRef<string | null>(null)
  React.useEffect(() => {
    if (reported.current === current) return
    const first = reported.current === null
    reported.current = current
    if (!first) onStatusChangeRef.current?.(status)
  }, [current, status])

  const context = React.useMemo(
    () => ({ handle, value: current, status, setValue, disabled, readOnly, required }),
    [handle, current, status, setValue, disabled, readOnly, required],
  )

  const content =
    children === undefined ? (
      <>
        <PhoneInputPrefix />
        <PhoneInputField />
        <PhoneInputOperator />
        <PhoneInputHidden />
      </>
    ) : (
      children
    )

  return (
    <PhoneContext.Provider value={context}>
      {usePart(handle, "root", {}, { ...props, children: content }, "div")}
    </PhoneContext.Provider>
  )
}

/** The country code. Shows `+977` unless it has children. */
export function PhoneInputPrefix({ children = "+977", ...props }: PartProps<"span">) {
  return usePart(usePhone("PhoneInputPrefix").handle, "prefix", {}, { ...props, children }, "span")
}

/**
 * The text field, a ui-sdk `Input` with the phone keyboard on mobiles. It takes every Input prop
 * except the value, which the `PhoneInput` around it owns.
 */
export function PhoneInputField(
  props: Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onValueChange">,
) {
  const phone = usePhone("PhoneInputField")
  return (
    <Input
      type="tel"
      inputMode="tel"
      autoComplete="tel-national"
      placeholder="98XXXXXXXX"
      aria-invalid={phone.status.invalid ? true : undefined}
      disabled={phone.disabled}
      readOnly={phone.readOnly}
      required={phone.required}
      {...props}
      value={phone.value}
      onValueChange={phone.setValue}
    />
  )
}

const operatorLabel = (state: { name: string | null }) => state.name

/** The operator of a mobile number, such as "Ncell". Only present when the prefix names one. */
export function PhoneInputOperator({
  children = operatorLabel,
  ...props
}: PartProps<"span", { operator: string | null; name: string | null }>) {
  return usePart(
    usePhone("PhoneInputOperator").handle,
    "operator",
    {},
    { ...props, children },
    "span",
  )
}

/** A hidden input that submits `+977…` under `name`, empty until the number is valid. */
export function PhoneInputHidden(props: Omit<PartProps<"input">, "name" | "value" | "type">) {
  return usePart(usePhone("PhoneInputHidden").handle, "hidden", {}, props, "input")
}
