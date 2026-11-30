<!--
@component
A field for a Nepali ID or tax number, a ui-sdk Input. It cleans what's typed (Nepali digits become
ASCII, passports go upper case), formats it as it's written (NID: 123-456-789-0), and marks a
full-length value that isn't valid with `aria-invalid`. Bind `value`, the cleaned value.
-->
<script lang="ts">
import {
  checkId,
  ID_RULES,
  type IdCheck,
  type IdRule,
  type Lang,
  type NepalIdKind,
} from "@nepali-ui/core"
import { ID_PLACEHOLDERS, idInputState } from "@nepali-ui/primitives"
import type { ChangeDetails } from "@ui-sdk/core"
import { Input } from "@ui-sdk/svelte/input"
import { type ComponentProps, untrack } from "svelte"
import type { Without } from "../internal/types.js"

let {
  kind,
  value = $bindable(),
  defaultValue = "",
  onValueChange,
  rule,
  name,
  digits = "en",
  onblur,
  ...rest
}: Without<
  ComponentProps<typeof Input>,
  "value" | "defaultValue" | "onValueChange" | "name" | "onblur"
> & {
  /** Which number: `"pan"`, `"vat"`, `"citizenship"`, `"nid"` or `"passport"`. */
  kind: NepalIdKind
  /** The cleaned value, like `"123456789"`. Bind it to control the field. */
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
  onblur?: (event: FocusEvent & { currentTarget: EventTarget & HTMLInputElement }) => void
} = $props()

// The starting value: read once, on purpose.
let inner = $state(untrack(() => defaultValue))
const current = $derived(value ?? inner)
const activeRule = $derived(rule ?? ID_RULES[kind])
let touched = $state(false)
const check = $derived(idInputState(kind, current, { touched, rule: activeRule, digits }))

function change(text: string, details: ChangeDetails<string>) {
  const next = checkId(kind, text, activeRule)
  const shown = idInputState(kind, next.value, { rule: activeRule, digits }).shown
  // The field shows the formatted value, not the typed text, when they differ.
  if (shown !== text) details.cancel()
  touched = false
  if (value === undefined) inner = next.value
  else value = next.value
  onValueChange?.(next.value, next)
}

function blur(event: FocusEvent & { currentTarget: EventTarget & HTMLInputElement }) {
  touched = true
  onblur?.(event)
}
</script>

<Input
  inputmode={activeRule.inputMode}
  autocomplete="off"
  spellcheck={false}
  placeholder={ID_PLACEHOLDERS[kind]}
  aria-invalid={check.invalid ? "true" : undefined}
  data-nepali-id-input={kind}
  data-invalid={check.invalid ? "" : undefined}
  data-valid={check.valid ? "" : undefined}
  {...rest}
  bind:value={() => check.shown, () => {}}
  onValueChange={change}
  onblur={blur}
/>
{#if name}
  <input type="hidden" {name} value={check.value} />
{/if}
