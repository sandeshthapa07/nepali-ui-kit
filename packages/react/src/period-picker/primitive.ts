import {
  type ChangeDetails,
  createChange,
  createRovingFocus,
  definePrimitive,
  selects,
} from "@ui-sdk/core"

/** One choice in a period grid: a month, a year, a fiscal year. */
export interface PeriodOption {
  /** Its key, such as `"2082-04"`, `"2082"`. */
  value: string
  label: string
  /** Screen-reader name, when the label alone is short, like "Shrawan 2082" for "Shrawan". */
  name?: string
  disabled?: boolean
  /** Marks the period holding today. */
  current?: boolean
}

export type PeriodValueChangeReason = "item-press" | "imperative"

export type PeriodGridOptions = {
  value?: string | null
  defaultValue?: string | null
  onValueChange?: (value: string | null, details: ChangeDetails<PeriodValueChangeReason>) => void
  options?: readonly PeriodOption[]
  /** Options per row, for Up and Down. Default `3`. */
  columns?: number
  disabled?: boolean
  readOnly?: boolean
}

export type PeriodGridState = {
  value: string | null
  focused: string | null
  options: readonly PeriodOption[]
  columns: number
  disabled: boolean
  readOnly: boolean
}

function settings(options: PeriodGridOptions) {
  return {
    options: options.options ?? [],
    columns: Math.max(1, options.columns ?? 3),
    disabled: options.disabled ?? false,
    readOnly: options.readOnly ?? false,
  }
}

function optionOf(state: PeriodGridState, key: string): PeriodOption | undefined {
  return state.options.find((option) => option.value === key)
}

/** The option that takes the tab stop first: the selected one, else the current one, else the first. */
function preferred(state: PeriodGridState): string | undefined {
  const enabled = state.options.filter((option) => !option.disabled)
  return (
    enabled.find((option) => option.value === state.value)?.value ??
    enabled.find((option) => option.current)?.value ??
    enabled[0]?.value
  )
}

/**
 * A grid of periods to pick one from, such as months or fiscal years: one tab stop, arrows move
 * by option and by row, Home and End go to the ends, and Enter, Space or a press picks.
 */
export const periodGrid = definePrimitive({
  name: "period-grid",
  options: {
    value: "value",
    defaultValue: "value",
    onValueChange: "callback",
    options: "value",
    columns: "number",
    disabled: "boolean",
    readOnly: "boolean",
  },
  controlled: ["value"],
  state: (options: PeriodGridOptions): PeriodGridState => ({
    ...settings(options),
    value: options.value ?? options.defaultValue ?? null,
    focused: null,
  }),
  sync: (options) => ({
    ...settings(options),
    ...(options.value === undefined ? {} : { value: options.value }),
  }),
  api: (context) => {
    const { store } = context
    const change = createChange(context)
    const roving = createRovingFocus(context, {
      slot: "option",
      key: "focused",
      remember: false,
      disabled: (item) => !!optionOf(store.get(), item.key)?.disabled,
      preferred: (item) => item.key === preferred(store.get()),
      claims: (state, item) => item.key === preferred(state),
      move: (event, { from, items, rtl }) => {
        if (event.ctrlKey || event.metaKey || event.altKey) return undefined
        const { columns } = store.get()
        const index = items.findIndex((item) => item.key === from.key)
        const sideways = rtl ? -1 : 1
        const step: Record<string, number> = {
          ArrowLeft: -sideways,
          ArrowRight: sideways,
          ArrowUp: -columns,
          ArrowDown: columns,
        }
        let target: number
        if (event.key in step) target = index + (step[event.key] ?? 0)
        else if (event.key === "Home") target = 0
        else if (event.key === "End") target = items.length - 1
        else return undefined
        return items[Math.min(items.length - 1, Math.max(0, target))]?.key ?? from.key
      },
    })

    function pick(key: string | null, reason: PeriodValueChangeReason, event?: Event) {
      const state = store.get()
      if (state.disabled || state.readOnly) return false
      if (key !== null && optionOf(state, key)?.disabled) return false
      return change("value", key, { reason, event })
    }

    return {
      roving,
      getValue: () => store.get().value,
      setValue: (value: string | null) => pick(value, "imperative"),
      focus: (key?: string) => roving.focus(key ?? store.get().focused ?? undefined),
      internal: {
        press: (key: string, event?: Event) => pick(key, "item-press", event),
        keydown(event: KeyboardEvent, el: HTMLElement, key: string) {
          if (event.defaultPrevented) return
          if ((event.key === "Enter" || event.key === " ") && !event.ctrlKey && !event.metaKey) {
            event.preventDefault()
            pick(key, "item-press", event)
            return
          }
          roving.keydown(event, el)
        },
      },
    }
  },
  slots: (slot) => ({
    root: slot<{}, { value: string | null; disabled: boolean }>({
      role: "listbox",
      keys: { none: "Focus stays on an option, whose keydown handles the keys." },
      state: (state) => ({ value: state.value, disabled: state.disabled }),
      attrs: (state) => ({
        "aria-disabled": state.disabled ? "true" : undefined,
        "aria-readonly": state.readOnly ? "true" : undefined,
        "data-disabled": state.disabled ? "" : undefined,
        "data-columns": String(state.columns),
      }),
    }),
    option: slot<
      { value: string },
      { option: PeriodOption | undefined; selected: boolean; disabled: boolean; current: boolean }
    >({
      role: "option",
      focus: "roving",
      props: { value: "string" },
      selects: selects({ focused: ({ key }) => [key, null] }),
      state: (state, { props }) => {
        const option = optionOf(state, props.value)
        return {
          option,
          selected: state.value === props.value,
          disabled: state.disabled || !!option?.disabled,
          current: !!option?.current,
        }
      },
      attrs: (state, part) => {
        const option = optionOf(state, part.props.value)
        const selected = state.value === part.props.value
        return {
          tabindex: state.disabled ? undefined : part.api.roving.tabIndex(state, part),
          "aria-selected": String(selected),
          "aria-disabled": option?.disabled ? "true" : undefined,
          "aria-label": option?.name,
          "aria-current": option?.current ? "date" : undefined,
          "data-value": part.props.value,
          "data-selected": selected ? "" : undefined,
          "data-disabled": state.disabled || option?.disabled ? "" : undefined,
          "data-current": option?.current ? "" : undefined,
        }
      },
      press: ({ api, props }, event) => {
        api.internal.press(props.value, event)
      },
      on: {
        keydown: (event, { api, el, props }) => {
          if (el) api.internal.keydown(event as KeyboardEvent, el, props.value)
        },
      },
      bind: (el, part) => part.api.roving.bind(el, part),
    }),
  }),
  agent: { actions: ["setValue"] },
})
