import { amountInWords, formatNpr, type Grouping, type Lang, parseAmount } from "@nepali-ui/core"
import { amountOutOfRange, editAmountInput, writeAmountInput } from "@nepali-ui/primitives"
import { Input } from "@ui-sdk/vue/input"
import {
  defineComponent,
  h,
  type InjectionKey,
  inject,
  nextTick,
  type PropType,
  provide,
  ref,
  type Slot,
  watch,
} from "vue"
import { useNepaliUI } from "./provider"

export type CurrencyState = {
  value: number | null
  text: string
  invalid: boolean
  filled: boolean
}

type CurrencyContext = {
  readonly state: CurrencyState
  readonly lang: Lang
  readonly digits: Lang
  readonly symbol: string
  readonly name: string | undefined
  readonly disabled: boolean
  readonly readOnly: boolean
  readonly required: boolean
  edit: (text: string, el: HTMLInputElement | null) => void
  finish: () => void
}

const CurrencyKey: InjectionKey<CurrencyContext> = Symbol("npr-currency-input")

function useCurrency(part: string): CurrencyContext {
  const context = inject(CurrencyKey, null)
  if (!context) throw new Error(`${part} must be used inside <NPRCurrencyInput>.`)
  return context
}

const slotContent = (slot: Slot | undefined, scope: Record<string, unknown>) =>
  slot ? slot(scope) : undefined

/**
 * An amount of Nepali rupees, grouped in lakhs and crores as it's typed, with Nepali or English
 * digits. Supports `v-model:value` (a number, or `null` while empty). Without content it renders
 * the symbol, the field and a hidden input when `name` is set; its default slot receives
 * `{ state }`.
 */
export const NPRCurrencyInput = defineComponent({
  name: "NPRCurrencyInput",
  inheritAttrs: false,
  props: {
    value: { type: Number as PropType<number | null>, default: undefined },
    defaultValue: { type: Number as PropType<number | null>, default: null },
    /** Default `"lakh"` (1,00,000). */
    grouping: { type: String as PropType<Grouping>, default: "lakh" },
    /** Most digits after the point. Default `2`. */
    decimals: { type: Number, default: 2 },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    /** Script of digits shown. Default: the provider's. */
    digits: { type: String as PropType<Lang>, default: undefined },
    /** Script of the amount in words. Default: the provider's. */
    lang: { type: String as PropType<Lang>, default: undefined },
    /** Written before the field. Default `"रु"` in Nepali, `"Rs."` in English. */
    symbol: { type: String, default: undefined },
    /** Submits the amount as a plain number under this name, through a hidden input. */
    name: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
    required: { type: Boolean, default: false },
  },
  emits: ["value-change", "update:value"],
  setup(props, { emit, slots, attrs }) {
    const settings = useNepaliUI()
    const options = () => ({
      grouping: props.grouping,
      decimals: props.decimals,
      digits: props.digits ?? settings.digits,
    })
    const inner = ref<number | null>(props.defaultValue)
    const current = () => (props.value === undefined ? inner.value : props.value)
    const text = ref(writeAmountInput(current(), options()))

    // A value from outside replaces the text unless the text already reads as it.
    watch(current, (value) => {
      if (parseAmount(text.value) !== value) text.value = writeAmountInput(value, options())
    })

    const context: CurrencyContext = {
      get state() {
        const value = current()
        return {
          value,
          text: text.value,
          invalid: amountOutOfRange(parseAmount(text.value), props.min, props.max),
          filled: text.value !== "",
        }
      },
      get lang() {
        return props.lang ?? settings.lang
      },
      get digits() {
        return props.digits ?? settings.digits
      },
      get symbol() {
        return props.symbol ?? ((props.lang ?? settings.lang) === "ne" ? "रु" : "Rs.")
      },
      get name() {
        return props.name
      },
      get disabled() {
        return props.disabled
      },
      get readOnly() {
        return props.readOnly
      },
      get required() {
        return props.required
      },
      edit: (next, el) => {
        const edit = editAmountInput(next, el?.selectionStart ?? null, options())
        text.value = edit.text
        if (edit.value !== current()) {
          emit("value-change", edit.value)
          emit("update:value", edit.value)
          if (props.value === undefined) inner.value = edit.value
        }
        // Put the caret back after the same digit it followed, once the grouped text is shown.
        if (el && edit.caret !== null) {
          const caret = edit.caret
          void nextTick().then(() => {
            if (el.ownerDocument.activeElement === el) el.setSelectionRange(caret, caret)
          })
        }
      },
      finish: () => {
        text.value = writeAmountInput(parseAmount(text.value), options())
      },
    }
    provide(CurrencyKey, context)

    return () => {
      const state = context.state
      return h(
        "div",
        {
          ...attrs,
          "data-slot": "npr-currency-input",
          "data-invalid": state.invalid ? "" : undefined,
          "data-filled": state.filled ? "" : undefined,
        },
        slotContent(slots.default, { state }) ?? [
          h(NPRCurrencyInputSymbol),
          h(NPRCurrencyInputField),
          h(NPRCurrencyInputHidden),
        ],
      )
    }
  },
})

/** The currency symbol before the field. */
export const NPRCurrencyInputSymbol = defineComponent({
  name: "NPRCurrencyInputSymbol",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    const currency = useCurrency("NPRCurrencyInputSymbol")
    return () =>
      h(
        "span",
        { "aria-hidden": "true", ...attrs, "data-slot": "npr-currency-input-symbol" },
        slotContent(slots.default, { state: currency.state }) ?? currency.symbol,
      )
  },
})

/** The text field, a ui-sdk `Input` with a decimal keypad on phones. Attrs go to the input. */
export const NPRCurrencyInputField = defineComponent({
  name: "NPRCurrencyInputField",
  inheritAttrs: false,
  setup(_, { attrs }) {
    const currency = useCurrency("NPRCurrencyInputField")
    return () => {
      const onBlur = attrs.onBlur as ((event: FocusEvent) => void) | undefined
      return h(Input, {
        inputmode: "decimal",
        autocomplete: "off",
        placeholder: currency.digits === "ne" ? "०" : "0",
        "aria-invalid": currency.state.invalid ? "true" : undefined,
        disabled: currency.disabled,
        readOnly: currency.readOnly,
        required: currency.required,
        ...attrs,
        value: currency.state.text,
        onValueChange: (next: string, details: { event?: Event }) => {
          const target = details.event?.target
          currency.edit(next, target instanceof HTMLInputElement ? target : null)
        },
        onBlur: (event: FocusEvent) => {
          currency.finish()
          onBlur?.(event)
        },
      })
    }
  },
})

/** The amount in words, such as "एक लाख पचास हजार रुपैयाँ मात्र". Empty while the field is. */
export const NPRCurrencyInputWords = defineComponent({
  name: "NPRCurrencyInputWords",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    const currency = useCurrency("NPRCurrencyInputWords")
    return () => {
      const { value } = currency.state
      let text = ""
      if (value !== null && value >= 0) {
        try {
          text = amountInWords(value, { lang: currency.lang })
        } catch {
          text = ""
        }
      }
      return h(
        "span",
        { "aria-live": "polite", ...attrs, "data-slot": "npr-currency-input-words" },
        slotContent(slots.default, { state: currency.state }) ?? text,
      )
    }
  },
})

/** Submits the amount as a plain number under the field's `name`. */
export const NPRCurrencyInputHidden = defineComponent({
  name: "NPRCurrencyInputHidden",
  setup() {
    const currency = useCurrency("NPRCurrencyInputHidden")
    return () => {
      const { value } = currency.state
      return currency.name
        ? h("input", {
            type: "hidden",
            name: currency.name,
            value: value === null ? "" : String(value),
          })
        : null
    }
  },
})

/** Formats an amount for display outside a field: `<NPRAmount :value="150000" />` → रु १,५०,०००. */
export const NPRAmount = defineComponent({
  name: "NPRAmount",
  inheritAttrs: false,
  props: {
    value: { type: Number, required: true },
    digits: { type: String as PropType<Lang>, default: undefined },
    symbol: { type: String, default: undefined },
    decimals: { type: Number, default: 2 },
    trimZeroDecimals: { type: Boolean, default: true },
    grouping: { type: String as PropType<Grouping>, default: "lakh" },
  },
  setup(props, { attrs }) {
    const settings = useNepaliUI()
    return () =>
      h(
        "span",
        { ...attrs, "data-slot": "npr-amount" },
        formatNpr(props.value, {
          digits: props.digits ?? settings.digits,
          symbol: props.symbol ?? (settings.lang === "ne" ? "रु" : "Rs."),
          decimals: props.decimals,
          trimZeroDecimals: props.trimZeroDecimals,
          grouping: props.grouping,
        }),
      )
  },
})

/**
 * An amount of rupees in words, for invoices and cheques: `<AmountInWords :value="1500.5" />` →
 * "एक हजार पाँच सय रुपैयाँ पचास पैसा मात्र". Empty for negative or invalid amounts.
 */
export const AmountInWords = defineComponent({
  name: "AmountInWords",
  inheritAttrs: false,
  props: {
    value: { type: Number, required: true },
    lang: { type: String as PropType<Lang>, default: undefined },
    /** Ends with "Only" / "मात्र". Default `true`. */
    only: { type: Boolean, default: true },
    /** Your own Nepali words for 0–99. */
    numberWords: { type: Array as PropType<readonly string[]>, default: undefined },
  },
  setup(props, { attrs }) {
    const settings = useNepaliUI()
    return () => {
      let text = ""
      try {
        text = amountInWords(props.value, {
          lang: props.lang ?? settings.lang,
          only: props.only,
          ...(props.numberWords ? { numberWords: props.numberWords } : {}),
        })
      } catch {
        text = ""
      }
      return h("span", { ...attrs, "data-slot": "amount-in-words" }, text)
    }
  },
})
