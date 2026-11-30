import { type Lang, type Pattern, parseBsInput, toIsoDate } from "@nepali-ui/core"
import { checkDateInput, maskDateInput, writeDateInput } from "@nepali-ui/primitives"
import { Input } from "@ui-sdk/vue/input"
import { defineComponent, h, type PropType, ref, watch } from "vue"
import { useNepaliUI } from "./provider"

/**
 * A text field for a BS date. Digits are grouped as typed (`20820112` → `2082-01-12`), Nepali or
 * English digits and month names are accepted, and the value is a plain `Date`. Supports
 * `v-model:value`; emits `invalid-change` when the text turns invalid or valid again. Attrs go to
 * the ui-sdk `Input`.
 */
export const NepaliDateInput = defineComponent({
  name: "NepaliDateInput",
  inheritAttrs: false,
  props: {
    /** The day typed, or `null` while empty or incomplete. */
    value: { type: Date as PropType<Date | null>, default: undefined },
    defaultValue: { type: Date as PropType<Date | null>, default: null },
    min: { type: Date, default: undefined },
    max: { type: Date, default: undefined },
    /** Script of digits written back into the field. Default: the provider's. */
    digits: { type: String as PropType<Lang>, default: undefined },
    /** Script of month names. Default: the provider's. */
    lang: { type: String as PropType<Lang>, default: undefined },
    /** How a valid day is written back on blur. Default `"YYYY-MM-DD"`. */
    format: { type: String as PropType<Pattern>, default: "YYYY-MM-DD" },
    /** Patterns accepted while typing. Default `BS_INPUT_PATTERNS`. */
    patterns: { type: Array as PropType<readonly string[]>, default: undefined },
    /** Submits the day as AD `"YYYY-MM-DD"` under this name, through a hidden input. */
    name: { type: String, default: undefined },
  },
  emits: ["value-change", "update:value", "invalid-change"],
  setup(props, { emit, attrs }) {
    const settings = useNepaliUI()
    const script = () => props.digits ?? settings.digits
    const inner = ref<Date | null>(props.defaultValue)
    const current = () => (props.value === undefined ? inner.value : props.value)
    const setValue = (next: Date | null) => {
      emit("value-change", next)
      emit("update:value", next)
      if (props.value === undefined) inner.value = next
    }
    const write = (date: Date | null) =>
      writeDateInput(date, {
        format: props.format,
        lang: props.lang ?? settings.lang,
        digits: script(),
      })
    const text = ref(write(current()))
    const invalid = ref(false)
    const markInvalid = (next: boolean) => {
      if (invalid.value !== next) emit("invalid-change", next)
      invalid.value = next
    }

    // When the value changes from outside, show it, unless the text already means that day.
    let lastKey = current() ? toIsoDate(current() as Date) : ""
    watch(
      () => {
        const value = current()
        return value ? toIsoDate(value) : ""
      },
      (key) => {
        if (key === lastKey) return
        lastKey = key
        const typed = parseBsInput(text.value, props.patterns)
        if ((typed ? toIsoDate(typed) : "") !== key) {
          text.value = write(current())
          invalid.value = false
        }
      },
    )

    const commit = (nextText: string, final: boolean) => {
      const check = checkDateInput(nextText, {
        ...(props.min ? { min: props.min } : {}),
        ...(props.max ? { max: props.max } : {}),
        ...(props.patterns ? { patterns: props.patterns } : {}),
        final,
      })
      if (check.empty) {
        markInvalid(false)
        if (current() !== null) {
          lastKey = ""
          setValue(null)
        }
        return
      }
      if (check.date) {
        markInvalid(false)
        const key = toIsoDate(check.date)
        const value = current()
        if (key !== (value ? toIsoDate(value) : "")) {
          lastKey = key
          setValue(check.date)
        }
        if (final) text.value = write(check.date)
        return
      }
      // Partial input isn't wrong yet; a full-length date that doesn't parse, or a blur, is.
      if (check.invalid) markInvalid(true)
    }

    return () => {
      const onBlur = attrs.onBlur as ((event: FocusEvent) => void) | undefined
      const value = current()
      return [
        h(Input, {
          inputmode: /[a-zA-Zऀ-ॿ]/.test(text.value.replace(/[०-९]/g, "")) ? "text" : "numeric",
          autocomplete: "off",
          placeholder: script() === "ne" ? "वववव-मम-गग" : "YYYY-MM-DD",
          "aria-invalid": invalid.value ? "true" : undefined,
          "data-nepali-date-input": "",
          "data-invalid": invalid.value ? "" : undefined,
          ...attrs,
          value: text.value,
          onValueChange: (next: string) => {
            const masked = maskDateInput(next)
            text.value = masked
            commit(masked, false)
          },
          onBlur: (event: FocusEvent) => {
            commit(text.value, true)
            onBlur?.(event)
          },
        }),
        props.name
          ? h("input", {
              type: "hidden",
              name: props.name,
              value: value ? toIsoDate(value) : "",
              "data-slot": "nepali-date-input-hidden",
            })
          : null,
      ]
    }
  },
})
