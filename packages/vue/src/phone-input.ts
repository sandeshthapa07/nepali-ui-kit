import type { Lang, PhoneType } from "@nepali-ui/core"
import {
  type PhoneStatus,
  phoneInput,
  phoneInputSettings,
  phoneStatus,
} from "@nepali-ui/primitives"
import { Input } from "@ui-sdk/vue/input"
import { type PrimitiveHandle, usePart, usePrimitive } from "@ui-sdk/vue/primitive"
import {
  computed,
  defineComponent,
  h,
  type InjectionKey,
  inject,
  type PropType,
  provide,
  ref,
  type Slot,
  watch,
} from "vue"
import { useNepaliUI } from "./provider"

type Context = {
  handle: PrimitiveHandle<typeof phoneInput>
  value: () => string
  status: () => PhoneStatus
  setValue: (value: string) => void
  disabled: () => boolean
  readOnly: () => boolean
  required: () => boolean
}

const PhoneKey: InjectionKey<Context> = Symbol("phone-input")

function usePhone(part: string): Context {
  const context = inject(PhoneKey, null)
  if (!context) throw new Error(`${part} must be used inside <PhoneInput>.`)
  return context
}

const slotContent = (slot: Slot | undefined, scope: Record<string, unknown>) =>
  slot ? slot(scope) : undefined

/**
 * A Nepali phone number field: +977, mobile and landline numbers, Nepali or English digits, and
 * the operator from the prefix. Supports `v-model:value`; emits `status-change` with the
 * number's type, operator, `+977` form and validity.
 */
export const PhoneInput = defineComponent({
  name: "PhoneInput",
  inheritAttrs: false,
  props: {
    value: { type: String, default: undefined },
    defaultValue: { type: String, default: "" },
    allow: { type: Array as PropType<PhoneType[]>, default: undefined },
    operators: { type: Object as PropType<Record<string, readonly string[]>>, default: undefined },
    lang: { type: String as PropType<Lang>, default: undefined },
    name: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
  },
  emits: ["value-change", "update:value", "status-change"],
  setup(props, { emit, slots }) {
    const settings = useNepaliUI()
    const inner = ref(props.defaultValue)
    const current = () => props.value ?? inner.value
    const options = () => ({
      value: current(),
      allow: props.allow,
      operators: props.operators,
      lang: props.lang ?? settings.lang,
      name: props.name,
    })
    const handle = usePrimitive(phoneInput, options)
    const status = computed(() => phoneStatus(phoneInputSettings(options())))
    watch(
      () => current(),
      () => emit("status-change", status.value),
    )
    provide(PhoneKey, {
      handle,
      value: current,
      status: () => status.value,
      setValue: (next) => {
        emit("value-change", next)
        emit("update:value", next)
        if (props.value === undefined) inner.value = next
      },
      disabled: () => props.disabled,
      readOnly: () => props.readOnly,
      required: () => props.required,
    })
    return usePart(handle, "root", undefined, undefined, {
      tag: "div",
      children: (state) =>
        slotContent(slots.default, { state }) ?? [
          h(PhoneInputPrefix),
          h(PhoneInputField),
          h(PhoneInputOperator),
          h(PhoneInputHidden),
        ],
    })
  },
})

/** The country code; `+977` unless its default slot is given. */
export const PhoneInputPrefix = defineComponent({
  name: "PhoneInputPrefix",
  inheritAttrs: false,
  setup(_, { slots }) {
    return usePart(usePhone("PhoneInputPrefix").handle, "prefix", undefined, undefined, {
      tag: "span",
      children: () => slotContent(slots.default, {}) ?? "+977",
    })
  },
})

/** The text field, a ui-sdk `Input` with the phone keyboard. Attrs go to the input. */
export const PhoneInputField = defineComponent({
  name: "PhoneInputField",
  inheritAttrs: false,
  setup(_, { attrs }) {
    const phone = usePhone("PhoneInputField")
    return () =>
      h(Input, {
        type: "tel",
        inputmode: "tel",
        autocomplete: "tel-national",
        placeholder: "98XXXXXXXX",
        "aria-invalid": phone.status().invalid ? "true" : undefined,
        disabled: phone.disabled(),
        readOnly: phone.readOnly(),
        required: phone.required(),
        ...attrs,
        value: phone.value(),
        onValueChange: (next: string) => phone.setValue(next),
      })
  },
})

/** The operator of a mobile number, like "Ncell". Only present when the prefix names one. */
export const PhoneInputOperator = defineComponent({
  name: "PhoneInputOperator",
  inheritAttrs: false,
  setup(_, { slots }) {
    return usePart(usePhone("PhoneInputOperator").handle, "operator", undefined, undefined, {
      tag: "span",
      children: (state) => slotContent(slots.default, { state }) ?? state.name,
    })
  },
})

/** A hidden input that submits `+977…` under `name`, empty until the number is valid. */
export const PhoneInputHidden = defineComponent({
  name: "PhoneInputHidden",
  inheritAttrs: false,
  setup() {
    return usePart(usePhone("PhoneInputHidden").handle, "hidden", undefined, undefined, "input")
  },
})
