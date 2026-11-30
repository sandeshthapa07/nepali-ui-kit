import { checkId, ID_RULES, type IdRule, type Lang, type NepalIdKind } from "@nepali-ui/core"
import { ID_PLACEHOLDERS, idInputState } from "@nepali-ui/primitives"
import { Input } from "@ui-sdk/vue/input"
import { defineComponent, h, type PropType, ref } from "vue"
import { useNepaliUI } from "./provider"

const idProps = {
  /** The cleaned value, like `"123456789"`. */
  value: { type: String, default: undefined },
  defaultValue: { type: String, default: "" },
  /** Your own rule, replacing the built-in one for `kind`. */
  rule: { type: Object as PropType<IdRule>, default: undefined },
  /** Submits the cleaned value under this name, through a hidden input. */
  name: { type: String, default: undefined },
  /** Script of digits shown. Default `"en"`, as IDs are written on documents. */
  digits: { type: String as PropType<Lang>, default: "en" },
} as const

/**
 * A field for a Nepali ID or tax number. It cleans what's typed (Nepali digits become ASCII,
 * passports go upper case), formats it as it's written (NID: 123-456-789-0), and marks a
 * full-length value that isn't valid with `aria-invalid`. Supports `v-model:value`;
 * `value-change` also gets the check, with `valid`.
 */
export const NepaliIdInput = defineComponent({
  name: "NepaliIdInput",
  inheritAttrs: false,
  props: {
    /** Which number: `"pan"`, `"vat"`, `"citizenship"`, `"nid"` or `"passport"`. */
    kind: { type: String as PropType<NepalIdKind>, required: true },
    ...idProps,
  },
  emits: ["value-change", "update:value"],
  setup(props, { emit, attrs }) {
    useNepaliUI()
    const inner = ref(props.defaultValue)
    const touched = ref(false)
    const current = () => props.value ?? inner.value
    const rule = () => props.rule ?? ID_RULES[props.kind]
    return () => {
      const state = idInputState(props.kind, current(), {
        touched: touched.value,
        rule: rule(),
        digits: props.digits,
      })
      const onBlur = attrs.onBlur as ((event: FocusEvent) => void) | undefined
      return [
        h(Input, {
          inputmode: rule().inputMode,
          autocomplete: "off",
          spellcheck: false,
          placeholder: ID_PLACEHOLDERS[props.kind],
          "aria-invalid": state.invalid ? "true" : undefined,
          "data-nepali-id-input": props.kind,
          "data-invalid": state.invalid ? "" : undefined,
          "data-valid": state.valid ? "" : undefined,
          ...attrs,
          value: state.shown,
          onValueChange: (text: string) => {
            const check = checkId(props.kind, text, rule())
            touched.value = false
            emit("value-change", check.value, check)
            emit("update:value", check.value)
            if (props.value === undefined) inner.value = check.value
          },
          onBlur: (event: FocusEvent) => {
            touched.value = true
            onBlur?.(event)
          },
        }),
        props.name ? h("input", { type: "hidden", name: props.name, value: state.value }) : null,
      ]
    }
  },
})

function alias(kind: NepalIdKind, name: string) {
  return defineComponent({
    name,
    inheritAttrs: false,
    props: idProps,
    emits: ["value-change", "update:value"],
    setup(props, { emit, attrs }) {
      return () =>
        h(NepaliIdInput, {
          ...attrs,
          ...props,
          kind,
          onValueChange: (...args: unknown[]) => emit("value-change", ...args),
          "onUpdate:value": (value: string) => emit("update:value", value),
        })
    },
  })
}

/** A PAN field: 9 digits. */
export const PANInput = alias("pan", "PANInput")
/** A VAT number field: the business's 9-digit PAN. */
export const VATInput = alias("vat", "VATInput")
/** A citizenship certificate number field. */
export const CitizenshipNumberInput = alias("citizenship", "CitizenshipNumberInput")
/** A National Identity Number field: 10 digits, shown 123-456-789-0. */
export const NationalIdInput = alias("nid", "NationalIdInput")
/** A passport number field. */
export const PassportInput = alias("passport", "PassportInput")
