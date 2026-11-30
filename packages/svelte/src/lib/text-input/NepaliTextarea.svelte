<!--
@component
NepaliTextInput for longer text: a ui-sdk Textarea that can grow with its text (`autoResize`).
Bind `value`, the Devanagari text, and `roman`; Ctrl+Space switches romanized typing.
-->
<script lang="ts">
import type { Lang } from "@nepali-ui/core"
import type { ChangeDetails } from "@ui-sdk/core"
import { Textarea } from "@ui-sdk/svelte/textarea"
import { type ComponentProps, untrack } from "svelte"
import type { Without } from "../internal/types.js"
import { createRomanTyping, isRomanToggle } from "./typing.js"

type Key = KeyboardEvent & { currentTarget: EventTarget & HTMLTextAreaElement }
type Focus = FocusEvent & { currentTarget: EventTarget & HTMLTextAreaElement }

let {
  value = $bindable(),
  defaultValue = "",
  onValueChange,
  roman = $bindable(),
  defaultRoman = true,
  onRomanChange,
  digits,
  onkeydown,
  onblur,
  ...rest
}: Without<
  ComponentProps<typeof Textarea>,
  "value" | "defaultValue" | "onValueChange" | "onkeydown" | "onblur"
> & {
  /** The text, in Devanagari. Bind it to control the field. */
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  /** Convert romanized typing. Bind it to control the toggle. Default `true`. */
  roman?: boolean
  defaultRoman?: boolean
  /** Runs when Ctrl+Space or Ctrl+. switches romanized typing. */
  onRomanChange?: (roman: boolean) => void
  /** Script of typed digits. Default `"ne"`. */
  digits?: Lang
  onkeydown?: (event: Key) => void
  onblur?: (event: Focus) => void
} = $props()

// Starting values: read once, on purpose.
let inner = $state(untrack(() => defaultValue))
let innerRoman = $state(untrack(() => defaultRoman))
const current = $derived(value ?? inner)
const romanOn = $derived(roman ?? innerRoman)
const typing = createRomanTyping(() => digits)

function change(next: string, details: ChangeDetails<string>) {
  const text = typing.apply(current, next, romanOn)
  if (text !== next) details.cancel()
  onValueChange?.(text)
  if (value === undefined) inner = text
  else value = text
}

function keydown(event: Key) {
  onkeydown?.(event)
  if (event.defaultPrevented || !isRomanToggle(event)) return
  event.preventDefault()
  typing.reset()
  const next = !romanOn
  onRomanChange?.(next)
  if (roman === undefined) innerRoman = next
  else roman = next
}

function blur(event: Focus) {
  typing.reset()
  onblur?.(event)
}
</script>

<Textarea
  lang="ne"
  autocorrect="off"
  spellcheck={false}
  data-nepali-text-input=""
  data-roman={romanOn ? "" : undefined}
  {...rest}
  bind:value={() => current, () => {}}
  onValueChange={change}
  onkeydown={keydown}
  onblur={blur}
/>
