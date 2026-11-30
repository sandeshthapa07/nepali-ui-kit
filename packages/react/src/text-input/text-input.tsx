"use client"

import { isRomanKey, type Lang, transliterate } from "@nepali-ui/core"
import { Input } from "@ui-sdk/react/input"
import { Textarea } from "@ui-sdk/react/textarea"
import * as React from "react"
import { dataAttrs, useControllable } from "../internal"

export interface RomanTypingOptions {
  /** Convert as you type. Default `true`. */
  enabled?: boolean
  /** Script of typed digits. Default `"ne"`. */
  digits?: Lang
}

/**
 * The typing engine behind `NepaliTextInput`, for wiring romanized typing into any text field.
 * Give `apply` the field's new text on each edit; it returns the text to show. Letters typed at the
 * end are held as the current word and shown in Devanagari, so `n`, `na`, `nam`… become न, न, नम…
 * A space, punctuation, or an edit anywhere else ends the word.
 */
export function useRomanTyping(current: string, options: RomanTypingOptions = {}) {
  const { enabled = true, digits = "ne" } = options
  const buffer = React.useRef("")
  const shown = React.useRef("")
  // An edit from outside (a reset, a controlled change) ends the word.
  const last = React.useRef(current)
  if (last.current !== current) {
    buffer.current = ""
    shown.current = ""
  }

  const apply = React.useCallback(
    (next: string): string => {
      const prev = last.current
      const write = (text: string) => {
        last.current = text
        return text
      }
      if (!enabled) {
        buffer.current = ""
        shown.current = ""
        return write(next)
      }
      const base = prev.slice(0, prev.length - shown.current.length)
      const convert = (roman: string) =>
        transliterate(roman, { digits: digits === "ne", purnabiram: true })
      if (next.length === prev.length + 1 && next.startsWith(prev)) {
        const char = next.slice(-1)
        if (isRomanKey(char)) {
          buffer.current += char
          shown.current = convert(buffer.current)
          return write(base + shown.current)
        }
        buffer.current = ""
        shown.current = ""
        return write(prev + convert(char))
      }
      if (next.length === prev.length - 1 && prev.startsWith(next) && buffer.current) {
        buffer.current = buffer.current.slice(0, -1)
        shown.current = convert(buffer.current)
        return write(base + shown.current)
      }
      buffer.current = ""
      shown.current = ""
      return write(next)
    },
    [enabled, digits],
  )

  const reset = React.useCallback(() => {
    buffer.current = ""
    shown.current = ""
  }, [])

  return {
    apply,
    reset,
    /** The romanized letters of the word being typed, for a hint like "namas → नमस". */
    buffer: () => buffer.current,
  }
}

type CommonProps = {
  /** The text, in Devanagari. Pass it to control the field. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Convert romanized typing. Pass it to control the toggle. Default `true`. */
  roman?: boolean
  defaultRoman?: boolean
  /** Runs when Ctrl+Space or Ctrl+. switches romanized typing. */
  onRomanChange?: (roman: boolean) => void
  /** Script of typed digits. Default `"ne"`. */
  digits?: Lang
}

function useNepaliText<E extends HTMLInputElement | HTMLTextAreaElement>(
  props: CommonProps & {
    onKeyDown?: React.KeyboardEventHandler<E>
    onBlur?: React.FocusEventHandler<E>
  },
) {
  const [value, setValue] = useControllable(
    props.value,
    props.defaultValue ?? "",
    props.onValueChange,
  )
  const [roman, setRoman] = useControllable(
    props.roman,
    props.defaultRoman ?? true,
    props.onRomanChange,
  )
  const typing = useRomanTyping(value, {
    enabled: roman,
    ...(props.digits ? { digits: props.digits } : {}),
  })
  return {
    value,
    roman,
    onValueChange: (next: string) => setValue(typing.apply(next)),
    onKeyDown: (event: React.KeyboardEvent<E>) => {
      props.onKeyDown?.(event)
      if (event.defaultPrevented) return
      if (event.ctrlKey && (event.key === " " || event.key === ".")) {
        event.preventDefault()
        typing.reset()
        setRoman(!roman)
      }
    },
    onBlur: (event: React.FocusEvent<E>) => {
      typing.reset()
      props.onBlur?.(event)
    },
  }
}

export type NepaliTextInputProps = CommonProps &
  Omit<React.ComponentProps<typeof Input>, "value" | "defaultValue" | "onValueChange">

/**
 * A text field that writes Nepali from romanized typing: type `namaste`, get नमस्ते. Ctrl+Space
 * switches it off and on, and `data-roman` shows which. The value is the Devanagari text.
 * `transliterate` in `@nepali-ui/core` documents the scheme.
 */
export function NepaliTextInput({
  value,
  defaultValue,
  onValueChange,
  roman,
  defaultRoman,
  onRomanChange,
  digits,
  onKeyDown,
  onBlur,
  ...props
}: NepaliTextInputProps) {
  const text = useNepaliText<HTMLInputElement>({
    value,
    defaultValue,
    onValueChange,
    roman,
    defaultRoman,
    onRomanChange,
    digits,
    onKeyDown,
    onBlur,
  })
  return (
    <Input
      lang="ne"
      autoComplete="off"
      autoCorrect="off"
      spellCheck={false}
      {...dataAttrs({ "nepali-text-input": true, roman: text.roman })}
      {...props}
      value={text.value}
      onValueChange={text.onValueChange}
      onKeyDown={text.onKeyDown}
      onBlur={text.onBlur}
    />
  )
}

export type NepaliTextareaProps = CommonProps &
  Omit<React.ComponentProps<typeof Textarea>, "value" | "defaultValue" | "onValueChange">

/** `NepaliTextInput` for longer text: a ui-sdk Textarea that can grow with its text. */
export function NepaliTextarea({
  value,
  defaultValue,
  onValueChange,
  roman,
  defaultRoman,
  onRomanChange,
  digits,
  onKeyDown,
  onBlur,
  ...props
}: NepaliTextareaProps) {
  const text = useNepaliText<HTMLTextAreaElement>({
    value,
    defaultValue,
    onValueChange,
    roman,
    defaultRoman,
    onRomanChange,
    digits,
    onKeyDown,
    onBlur,
  })
  return (
    <Textarea
      lang="ne"
      autoCorrect="off"
      spellCheck={false}
      {...dataAttrs({ "nepali-text-input": true, roman: text.roman })}
      {...props}
      value={text.value}
      onValueChange={text.onValueChange}
      onKeyDown={text.onKeyDown}
      onBlur={text.onBlur}
    />
  )
}
