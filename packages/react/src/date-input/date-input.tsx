"use client"

import {
  formatBs,
  type Lang,
  maskBsDate,
  type Pattern,
  parseBsInput,
  toIsoDate,
} from "@nepali-ui/core"
import { Input } from "@ui-sdk/react/input"
import * as React from "react"
import { dataAttrs, useControllable } from "../internal"
import { useNepaliUI } from "../provider"

type InputProps = React.ComponentProps<typeof Input>

export type NepaliDateInputProps = Omit<
  InputProps,
  "value" | "defaultValue" | "onValueChange" | "type" | "name" | "min" | "max"
> & {
  /** The day typed, a plain `Date`, or `null` while empty or incomplete. Pass it to control the field. */
  value?: Date | null
  defaultValue?: Date | null
  /** Runs when the text becomes a valid day in range, or is cleared. */
  onValueChange?: (value: Date | null) => void
  /** Runs when the text turns invalid or valid again. */
  onInvalidChange?: (invalid: boolean) => void
  min?: Date
  max?: Date
  /** Script of digits written back into the field. Default: the provider's. */
  digits?: Lang
  /** Script of month names, for typed names like "१२ बैशाख २०८२". Default: the provider's. */
  lang?: Lang
  /** How a valid day is written back on blur. Default `"YYYY-MM-DD"`. */
  format?: Pattern
  /** Patterns accepted while typing. Default `BS_INPUT_PATTERNS`. */
  patterns?: readonly string[]
  /** Submits the day as AD `"YYYY-MM-DD"` under this name, through a hidden input. */
  name?: string
}

function inBounds(date: Date, min?: Date, max?: Date): boolean {
  const iso = toIsoDate(date)
  return (!min || iso >= toIsoDate(min)) && (!max || iso <= toIsoDate(max))
}

/**
 * A text field for a BS date. Digits are grouped as typed (`20820112` → `2082-01-12`), Nepali or
 * English digits and month names are accepted, and the value is a plain `Date`. Pair it with
 * `NepaliDatePicker` for a calendar button.
 *
 * ```tsx
 * <NepaliDateInput name="dob" max={new Date()} onValueChange={setDob} />
 * ```
 */
export function NepaliDateInput({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  onInvalidChange,
  min,
  max,
  digits,
  lang,
  format = "YYYY-MM-DD",
  patterns,
  name,
  onBlur,
  placeholder,
  ...props
}: NepaliDateInputProps) {
  const settings = useNepaliUI()
  const script = digits ?? settings.digits
  const names = lang ?? settings.lang
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange)
  const write = React.useCallback(
    (date: Date | null) => (date ? formatBs(date, format, { lang: names, digits: script }) : ""),
    [format, names, script],
  )
  const [text, setText] = React.useState(() => write(value))
  const [invalid, setInvalid] = React.useState(false)

  // When the value changes from outside, show it, unless the text already means that day.
  const valueKey = value ? toIsoDate(value) : ""
  const lastKey = React.useRef(valueKey)
  React.useEffect(() => {
    if (valueKey === lastKey.current) return
    lastKey.current = valueKey
    const typed = parseBsInput(text, patterns)
    if ((typed ? toIsoDate(typed) : "") !== valueKey) {
      setText(write(value))
      setInvalid(false)
    }
  }, [valueKey, value, text, patterns, write])

  const onInvalidRef = React.useRef(onInvalidChange)
  onInvalidRef.current = onInvalidChange
  const markInvalid = (next: boolean) => {
    setInvalid((previous) => {
      if (previous !== next) onInvalidRef.current?.(next)
      return next
    })
  }

  const commit = (nextText: string, final: boolean) => {
    if (!nextText.trim()) {
      markInvalid(false)
      if (value !== null) {
        lastKey.current = ""
        setValue(null)
      }
      return
    }
    const parsed = parseBsInput(nextText, patterns)
    if (parsed && inBounds(parsed, min, max)) {
      markInvalid(false)
      const key = toIsoDate(parsed)
      if (key !== valueKey) {
        lastKey.current = key
        setValue(parsed)
      }
      if (final) setText(write(parsed))
      return
    }
    // Partial input isn't wrong yet; a full-length date that doesn't parse, or a blur, is.
    if (final || parsed || nextText.replace(/\s/g, "").length >= 10) markInvalid(true)
  }

  return (
    <>
      <Input
        inputMode={/[a-zA-Zऀ-ॿ]/.test(text.replace(/[०-९]/g, "")) ? "text" : "numeric"}
        autoComplete="off"
        placeholder={placeholder ?? (script === "ne" ? "वववव-मम-गग" : "YYYY-MM-DD")}
        aria-invalid={invalid ? true : undefined}
        {...dataAttrs({ "nepali-date-input": true, invalid })}
        {...props}
        value={text}
        onValueChange={(next) => {
          const masked = /^[\d०-९\s\-/.]*$/.test(next) ? maskBsDate(next) : next
          setText(masked)
          commit(masked, false)
        }}
        onBlur={(event) => {
          commit(text, true)
          onBlur?.(event)
        }}
      />
      {name ? (
        <input
          type="hidden"
          name={name}
          value={value ? toIsoDate(value) : ""}
          data-slot="nepali-date-input-hidden"
        />
      ) : null}
    </>
  )
}
