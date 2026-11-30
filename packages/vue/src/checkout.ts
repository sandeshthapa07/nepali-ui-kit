import { type Lang, toIsoDate } from "@nepali-ui/core"
import {
  DELIVERY_LABELS,
  type DeliverySlot,
  type DeliverySlotValue,
  deliveryDayOptions,
  deliverySlotOptions,
  getDeliverySlots,
  getPaymentMethods,
  type PaymentMethodInfo,
  pickDeliveryDay,
} from "@nepali-ui/primitives"
import { Radio, RadioGroup, RadioIndicator } from "@ui-sdk/vue/radio"
import type { CalendarEvent } from "nepali-day-picker/holidays"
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
  type VNodeChild,
} from "vue"
import { PeriodGrid } from "./period"
import { useNepaliUI } from "./provider"

const slotContent = (slot: Slot | undefined, scope: Record<string, unknown>) =>
  slot ? slot(scope) : undefined

// Payment methods

/** A way to pay. Bring your own `icon`: this package ships no payment brands' logos. */
export interface PaymentMethod extends PaymentMethodInfo {
  /** Content before the name, or a function that renders it. */
  icon?: VNodeChild | (() => VNodeChild)
}

const MethodsKey: InjectionKey<{ readonly methods: readonly PaymentMethod[] }> =
  Symbol("payment-methods")

/**
 * Choose how to pay: eSewa, Khalti, connectIPS, Fonepay, card or cash on delivery, as cards in a
 * ui-sdk RadioGroup (one tab stop, arrow keys, `name` submits the id). Supports `v-model:value`.
 * Its default slot, given `{ methods }`, replaces the cards.
 */
export const PaymentMethodSelect = defineComponent({
  name: "PaymentMethodSelect",
  inheritAttrs: false,
  props: {
    value: { type: String as PropType<string | null>, default: undefined },
    defaultValue: { type: String as PropType<string | null>, default: null },
    /** The methods offered. Default: `getPaymentMethods(lang)`. */
    methods: { type: Array as PropType<readonly PaymentMethod[]>, default: undefined },
    lang: { type: String as PropType<Lang>, default: undefined },
  },
  emits: ["value-change", "update:value"],
  setup(props, { emit, slots, attrs }) {
    const settings = useNepaliUI()
    const inner = ref<string | null>(props.defaultValue)
    const list = computed(
      (): readonly PaymentMethod[] =>
        props.methods ?? getPaymentMethods(props.lang ?? settings.lang),
    )
    provide(MethodsKey, {
      get methods() {
        return list.value
      },
    })
    return () =>
      h(
        RadioGroup,
        {
          "data-payment-method-select": "",
          ...attrs,
          value: props.value === undefined ? inner.value : props.value,
          onValueChange: (next: string | null, details: { canceled?: boolean }) => {
            if (details?.canceled) return
            emit("value-change", next)
            emit("update:value", next)
            if (props.value === undefined) inner.value = next
          },
        },
        () =>
          slotContent(slots.default, { methods: list.value }) ??
          list.value.map((method) => h(PaymentMethodOption, { key: method.id, method })),
      )
  },
})

/**
 * One method as a clickable card: a label holding the radio, icon, name and description. Its
 * default slot, given `{ method }`, replaces the content after the radio. Style the card from the
 * radio inside it, like `:has([data-checked])`.
 */
export const PaymentMethodOption = defineComponent({
  name: "PaymentMethodOption",
  inheritAttrs: false,
  props: { method: { type: Object as PropType<PaymentMethod>, required: true } },
  setup(props, { slots, attrs }) {
    if (!inject(MethodsKey, null)) {
      throw new Error("PaymentMethodOption must be used inside <PaymentMethodSelect>.")
    }
    return () => {
      const { method } = props
      const icon = typeof method.icon === "function" ? method.icon() : method.icon
      return h(
        "label",
        {
          ...attrs,
          "data-slot": "payment-method",
          "data-method": method.id,
          "data-disabled": method.disabled ? "" : undefined,
        },
        [
          h(
            Radio,
            { value: method.id, disabled: method.disabled, "data-payment-method-radio": "" },
            () => h(RadioIndicator),
          ),
          slotContent(slots.default, { method }) ?? [
            icon ? h("span", { "data-slot": "payment-method-icon" }, [icon]) : null,
            h("span", { "data-slot": "payment-method-text" }, [
              h("span", { "data-slot": "payment-method-label" }, method.label),
              method.description
                ? h("span", { "data-slot": "payment-method-description" }, method.description)
                : null,
            ]),
          ],
        ],
      )
    }
  },
})

// Delivery slots

type SlotContext = {
  readonly dayOptions: ReturnType<typeof deliveryDayOptions>
  readonly slotOptions: ReturnType<typeof deliverySlotOptions>
  readonly value: DeliverySlotValue | null
  pickDay: (key: string | null) => void
  pickSlot: (key: string | null) => void
  readonly labels: { days: string; slots: string }
}

const SlotKey: InjectionKey<SlotContext> = Symbol("delivery-slot-picker")

function useSlot(part: string): SlotContext {
  const context = inject(SlotKey, null)
  if (!context) throw new Error(`${part} must be used inside <DeliverySlotPicker>.`)
  return context
}

/**
 * Pick a delivery day and a time slot. Days are labelled the Nepali way (आज, भोलि, then weekday and
 * BS date); Saturdays and public holidays are skipped unless you say otherwise. Built on two
 * `PeriodGrid`s, so arrow keys work in each. Supports `v-model:value` with `{ date, slot }`.
 */
export const DeliverySlotPicker = defineComponent({
  name: "DeliverySlotPicker",
  inheritAttrs: false,
  props: {
    value: { type: Object as PropType<DeliverySlotValue | null>, default: undefined },
    defaultValue: { type: Object as PropType<DeliverySlotValue | null>, default: null },
    /** Days offered. Default `7`. */
    days: { type: Number, default: 7 },
    /** First day offered, counted from today: `1` starts tomorrow. Default `0`. */
    startOffset: { type: Number, default: 0 },
    /** Slots each day. Default `getDeliverySlots(lang)`. */
    slots: { type: Array as PropType<readonly DeliverySlot[]>, default: undefined },
    /** Holidays in nepali-day-picker's format; holidays can't be picked unless `deliverOnHolidays`. */
    events: { type: Array as PropType<readonly CalendarEvent[]>, default: undefined },
    deliverOnHolidays: { type: Boolean, default: false },
    /** Saturdays can't be picked unless this is set. */
    deliverOnSaturdays: { type: Boolean, default: false },
    /** Days that can't be picked for your own reasons. */
    isDateDisabled: { type: Function as PropType<(date: Date) => boolean>, default: undefined },
    /** Slots that can't be picked on a day, such as morning on today after 9am. */
    isSlotDisabled: {
      type: Function as PropType<(date: Date, slot: string) => boolean>,
      default: undefined,
    },
    today: { type: Date, default: undefined },
    lang: { type: String as PropType<Lang>, default: undefined },
    digits: { type: String as PropType<Lang>, default: undefined },
    /** Submits `name.date` (AD `"YYYY-MM-DD"`) and `name.slot`. */
    name: { type: String, default: undefined },
  },
  emits: ["value-change", "update:value"],
  setup(props, { emit, slots, attrs }) {
    const settings = useNepaliUI()
    const inner = ref<DeliverySlotValue | null>(props.defaultValue)
    const current = () => (props.value === undefined ? inner.value : props.value)
    const setValue = (next: DeliverySlotValue | null) => {
      emit("value-change", next)
      emit("update:value", next)
      if (props.value === undefined) inner.value = next
    }
    const lang = () => props.lang ?? settings.lang
    const dayOptions = computed(() =>
      deliveryDayOptions({
        days: props.days,
        startOffset: props.startOffset,
        deliverOnHolidays: props.deliverOnHolidays,
        deliverOnSaturdays: props.deliverOnSaturdays,
        lang: lang(),
        digits: props.digits ?? props.lang ?? settings.digits,
        ...(props.events ? { events: props.events } : {}),
        ...(props.isDateDisabled ? { isDateDisabled: props.isDateDisabled } : {}),
        ...(props.today ? { today: props.today } : {}),
      }),
    )
    const slotOptions = computed(() =>
      deliverySlotOptions(props.slots ?? getDeliverySlots(lang()), current(), props.isSlotDisabled),
    )
    provide(SlotKey, {
      get dayOptions() {
        return dayOptions.value
      },
      get slotOptions() {
        return slotOptions.value
      },
      get value() {
        return current()
      },
      pickDay: (key) => setValue(pickDeliveryDay(key, current(), props.isSlotDisabled)),
      pickSlot: (key) => {
        const value = current()
        if (value) setValue({ date: value.date, slot: key })
      },
      get labels() {
        return DELIVERY_LABELS[lang()]
      },
    })
    return () => {
      const value = current()
      return h("div", { ...attrs, "data-slot": "delivery-slot-picker" }, [
        slotContent(slots.default, { value }) ?? [h(DeliveryDays), h(DeliverySlots)],
        props.name
          ? [
              h("input", {
                type: "hidden",
                name: `${props.name}.date`,
                value: value ? toIsoDate(value.date) : "",
              }),
              h("input", { type: "hidden", name: `${props.name}.slot`, value: value?.slot ?? "" }),
            ]
          : null,
      ])
    }
  },
})

/** The days, a `PeriodGrid`. Takes its attrs, like `columns`, and its `{ option }` slot. */
export const DeliveryDays = defineComponent({
  name: "DeliveryDays",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    const context = useSlot("DeliveryDays")
    return () =>
      h(
        PeriodGrid,
        {
          "aria-label": context.labels.days,
          "data-delivery-days": "",
          columns: 4,
          ...attrs,
          options: context.dayOptions,
          value: context.value ? toIsoDate(context.value.date) : null,
          "onUpdate:value": context.pickDay,
        },
        slots,
      )
  },
})

/** The slots of the picked day, a `PeriodGrid`. Disabled until a day is picked. */
export const DeliverySlots = defineComponent({
  name: "DeliverySlots",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    const context = useSlot("DeliverySlots")
    return () =>
      h(
        PeriodGrid,
        {
          "aria-label": context.labels.slots,
          "data-delivery-slots": "",
          columns: 3,
          ...attrs,
          options: context.slotOptions,
          value: context.value?.slot ?? null,
          "onUpdate:value": context.pickSlot,
        },
        slots,
      )
  },
})

export { PeriodGridOption as DeliveryOption } from "./period"
