<!--
@component
A text field for a BS date, a ui-sdk Input. Digits are grouped as typed (`20820112` →
`2082-01-12`), Nepali or English digits and month names are accepted, and the value is a plain
`Date`. Bind `value`; it's `null` while empty or incomplete.
-->
<script lang="ts">
import { type Lang, type Pattern, parseBsInput, toIsoDate } from "@nepali-ui/core"
import { checkDateInput, maskDateInput, writeDateInput } from "@nepali-ui/primitives"
import type { ChangeDetails } from "@ui-sdk/core"
import { Input } from "@ui-sdk/svelte/input"
import { type ComponentProps, untrack } from "svelte"
import type { Without } from "../internal/types.js"
import { useNepaliUI } from "../provider.js"

let {
  value = $bindable(),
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
  onblur,
  placeholder,
  ...rest
}: Without<
  ComponentProps<typeof Input>,
  "value" | "defaultValue" | "onValueChange" | "type" | "name" | "min" | "max" | "onblur"
> & {
  /** The day typed, a plain `Date`, or `null` while empty or incomplete. Bind it to control the field. */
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
  /** Patterns accepted while typing. */
  patterns?: readonly string[]
  /** Submits the day as AD `"YYYY-MM-DD"` under this name, through a hidden input. */
  name?: string
  onblur?: (event: FocusEvent & { currentTarget: EventTarget & HTMLInputElement }) => void
} = $props()

const settings = useNepaliUI()
const script = $derived(digits ?? settings.digits)
const names = $derived(lang ?? settings.lang)
// Starting values: read once, on purpose.
let inner = $state<Date | null>(untrack(() => defaultValue))
const current = $derived(value === undefined ? inner : value)
const keyOf = (date: Date | null) => (date ? toIsoDate(date) : "")
const write = (date: Date | null) => writeDateInput(date, { format, lang: names, digits: script })

let text = $state(untrack(() => write(current)))
let invalid = $state(false)
let lastKey = untrack(() => keyOf(current))

// When the value changes from outside, show it, unless the text already means that day.
$effect.pre(() => {
  const key = keyOf(current)
  if (key === lastKey) return
  lastKey = key
  untrack(() => {
    const typed = parseBsInput(text, patterns)
    if (keyOf(typed) !== key) {
      text = write(current)
      invalid = false
    }
  })
})

function setValue(next: Date | null) {
  onValueChange?.(next)
  if (value === undefined) inner = next
  else value = next
}

function markInvalid(next: boolean) {
  if (invalid !== next) onInvalidChange?.(next)
  invalid = next
}

function commit(nextText: string, final: boolean) {
  const check = checkDateInput(nextText, {
    ...(min ? { min } : {}),
    ...(max ? { max } : {}),
    ...(patterns ? { patterns } : {}),
    final,
  })
  if (check.empty) {
    markInvalid(false)
    if (current !== null) {
      lastKey = ""
      setValue(null)
    }
    return
  }
  if (check.date) {
    markInvalid(false)
    const key = toIsoDate(check.date)
    if (key !== keyOf(current)) {
      lastKey = key
      setValue(check.date)
    }
    if (final) text = write(check.date)
    return
  }
  // Partial input isn't wrong yet; a full-length date that doesn't parse, or a blur, is.
  if (check.invalid) markInvalid(true)
}

function change(next: string, details: ChangeDetails<string>) {
  const masked = maskDateInput(next)
  // The field shows our text, not the typed one, when masking changed it.
  if (masked !== next) details.cancel()
  text = masked
  commit(masked, false)
}

function blur(event: FocusEvent & { currentTarget: EventTarget & HTMLInputElement }) {
  commit(text, true)
  onblur?.(event)
}
</script>

<Input
  inputmode={/[a-zA-Zऀ-ॿ]/.test(text.replace(/[०-९]/g, "")) ? "text" : "numeric"}
  autocomplete="off"
  placeholder={placeholder ?? (script === "ne" ? "वववव-मम-गग" : "YYYY-MM-DD")}
  aria-invalid={invalid ? "true" : undefined}
  data-nepali-date-input=""
  data-invalid={invalid ? "" : undefined}
  {...rest}
  bind:value={() => text, () => {}}
  onValueChange={change}
  onblur={blur}
/>
{#if name}
  <input
    type="hidden"
    {name}
    value={current ? toIsoDate(current) : ""}
    data-slot="nepali-date-input-hidden"
  />
{/if}
