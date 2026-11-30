"use client"

import { type PartProps, renderElement } from "@ui-sdk/react/primitive"
import * as React from "react"

/**
 * State a parent can control with `value` and `onChange`, or leave to the component with
 * `defaultValue`. The callback always runs; the component only keeps the value itself when
 * uncontrolled.
 */
export function useControllable<T>(
  value: T | undefined,
  defaultValue: T,
  onChange: ((value: T) => void) | undefined,
): [T, (next: T) => void] {
  const [inner, setInner] = React.useState(defaultValue)
  const controlled = value !== undefined
  const onChangeRef = React.useRef(onChange)
  onChangeRef.current = onChange
  const set = React.useCallback(
    (next: T) => {
      onChangeRef.current?.(next)
      if (!controlled) setInner(next)
    },
    [controlled],
  )
  return [controlled ? (value as T) : inner, set]
}

/** Turns `{ invalid: true, filled: false }` into `{ "data-invalid": "" }`. */
export function dataAttrs(flags: Record<string, boolean | string | null | undefined>) {
  const attrs: Record<string, string | undefined> = {}
  for (const [name, on] of Object.entries(flags)) {
    attrs[`data-${name}`] = on === true ? "" : typeof on === "string" ? on : undefined
  }
  return attrs
}

type Tag = keyof React.JSX.IntrinsicElements

/**
 * A part with no primitive behind it: a `data-slot`, state attributes, and the same `render`,
 * `className` and `children` functions ui-sdk's parts take.
 */
export function Part<T extends Tag, State>({
  tag,
  slot,
  state,
  attrs,
  props,
}: {
  tag: T
  slot: string
  state: State
  attrs?: Record<string, unknown>
  props: PartProps<T, State>
}) {
  const { render, ...rest } = props
  return renderElement(tag, { "data-slot": slot, ...attrs, ...rest }, render, state)
}
