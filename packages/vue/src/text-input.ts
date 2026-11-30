import type { Lang } from "@nepali-ui/core"
import { RomanTyper } from "@nepali-ui/primitives"
import { Input } from "@ui-sdk/vue/input"
import { Textarea } from "@ui-sdk/vue/textarea"
import { type Component, defineComponent, h, type PropType, ref, watch } from "vue"

export interface RomanTypingOptions {
  /** Convert as you type. Default `true`. */
  enabled?: () => boolean
  /** Script of typed digits. Default `"ne"`. */
  digits?: Lang
}

/**
 * The typing engine behind `NepaliTextInput`, for wiring romanized typing into any text field.
 * `current` reads the field's text; give `apply` the new text on each edit and show what it
 * returns. Call it in `setup`.
 */
export function useRomanTyping(current: () => string, options: RomanTypingOptions = {}) {
  const typer = new RomanTyper({ digits: options.digits ?? "ne" })
  let last = current()
  // An edit from outside (a reset, a controlled change) ends the word.
  watch(current, (text) => {
    if (text !== last) {
      typer.reset()
      last = text
    }
  })
  return {
    apply(next: string): string {
      const text = typer.apply(last, next, options.enabled?.() ?? true)
      last = text
      return text
    },
    reset: () => typer.reset(),
    /** The romanized letters of the word being typed, for a hint like "namas → नमस". */
    buffer: () => typer.buffer,
  }
}

const textProps = {
  /** The text, in Devanagari. */
  value: { type: String, default: undefined },
  defaultValue: { type: String, default: "" },
  /** Convert romanized typing. Supports `v-model:roman`. Default `true`. */
  roman: { type: Boolean, default: undefined },
  defaultRoman: { type: Boolean, default: true },
  /** Script of typed digits. Default `"ne"`. */
  digits: { type: String as PropType<Lang>, default: undefined },
} as const

function nepaliText(name: string, control: Component, extra: Record<string, unknown>) {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: textProps,
    emits: ["value-change", "update:value", "roman-change", "update:roman"],
    setup(props, { emit, attrs }) {
      const innerValue = ref(props.defaultValue)
      const innerRoman = ref(props.defaultRoman)
      const value = () => props.value ?? innerValue.value
      const roman = () => props.roman ?? innerRoman.value
      const typing = useRomanTyping(value, {
        enabled: roman,
        ...(props.digits ? { digits: props.digits } : {}),
      })
      const setValue = (next: string) => {
        emit("value-change", next)
        emit("update:value", next)
        if (props.value === undefined) innerValue.value = next
      }
      const setRoman = (next: boolean) => {
        emit("roman-change", next)
        emit("update:roman", next)
        if (props.roman === undefined) innerRoman.value = next
      }
      return () => {
        const onKeydown = attrs.onKeydown as ((event: KeyboardEvent) => void) | undefined
        const onBlur = attrs.onBlur as ((event: FocusEvent) => void) | undefined
        return h(control, {
          lang: "ne",
          autocorrect: "off",
          spellcheck: false,
          ...extra,
          "data-nepali-text-input": "",
          "data-roman": roman() ? "" : undefined,
          ...attrs,
          value: value(),
          onValueChange: (next: string) => setValue(typing.apply(next)),
          onKeydown: (event: KeyboardEvent) => {
            onKeydown?.(event)
            if (event.defaultPrevented) return
            if (event.ctrlKey && (event.key === " " || event.key === ".")) {
              event.preventDefault()
              typing.reset()
              setRoman(!roman())
            }
          },
          onBlur: (event: FocusEvent) => {
            typing.reset()
            onBlur?.(event)
          },
        })
      }
    },
  })
}

/**
 * A text field that writes Nepali from romanized typing: type `namaste`, get नमस्ते. Ctrl+Space
 * (or Ctrl+.) switches it off and on, and `data-roman` shows which. Supports `v-model:value`
 * (the Devanagari text) and `v-model:roman`. Attrs go to the ui-sdk `Input`.
 */
export const NepaliTextInput = nepaliText("NepaliTextInput", Input, { autocomplete: "off" })

/** `NepaliTextInput` for longer text, on a ui-sdk `Textarea`. */
export const NepaliTextarea = nepaliText("NepaliTextarea", Textarea, {})
