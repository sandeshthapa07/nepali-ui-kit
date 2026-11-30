import { type BsMonth, type Lang, parseBsMonthKey, toBsMonthKey } from "@nepali-ui/core"
import {
  initialPickerYear,
  monthPickerPage,
  type PeriodOption,
  periodGrid,
} from "@nepali-ui/primitives"
import { type PrimitiveHandle, usePart, usePrimitive } from "@ui-sdk/vue/primitive"
import {
  defineComponent,
  Fragment,
  h,
  type InjectionKey,
  inject,
  type PropType,
  provide,
  ref,
  type Slot,
} from "vue"
import { useNepaliUI } from "./provider"

type Handle = PrimitiveHandle<typeof periodGrid>
const GridKey: InjectionKey<Handle> = Symbol("period-grid")

const slotContent = (slot: Slot | undefined, scope: Record<string, unknown>) =>
  slot ? slot(scope) : undefined

/**
 * A grid of periods to pick one from, with one tab stop and arrow keys by option and by row.
 * Supports `v-model:value`. Its default slot receives `{ option }` to render each option.
 */
export const PeriodGrid = defineComponent({
  name: "PeriodGrid",
  inheritAttrs: false,
  props: {
    value: { type: String as PropType<string | null>, default: undefined },
    defaultValue: { type: String as PropType<string | null>, default: undefined },
    options: { type: Array as PropType<readonly PeriodOption[]>, default: () => [] },
    columns: { type: Number, default: undefined },
    disabled: { type: Boolean, default: undefined },
    readOnly: { type: Boolean, default: undefined },
  },
  emits: ["value-change", "update:value"],
  setup(props, { emit, slots }) {
    const handle = usePrimitive(periodGrid, () => ({
      value: props.value,
      defaultValue: props.defaultValue,
      options: props.options,
      columns: props.columns,
      disabled: props.disabled,
      readOnly: props.readOnly,
      onValueChange(value, details) {
        emit("value-change", value, details)
        if (!details.canceled) emit("update:value", value)
      },
    }))
    provide(GridKey, handle)
    return usePart(handle, "root", undefined, undefined, {
      tag: "div",
      children: () =>
        props.options.map((option) =>
          slots.default
            ? h(Fragment, { key: option.value }, slots.default({ option }))
            : h(PeriodGridOption, { key: option.value, value: option.value }),
        ),
    })
  },
})

/** One period. Shows its label unless its default slot, which receives `{ state }`, is given. */
export const PeriodGridOption = defineComponent({
  name: "PeriodGridOption",
  inheritAttrs: false,
  props: { value: { type: String, required: true } },
  setup(props, { slots }) {
    const handle = inject(GridKey, null)
    if (!handle) throw new Error("PeriodGridOption must be used inside <PeriodGrid>.")
    return usePart(
      handle,
      "option",
      () => ({ value: props.value }),
      () => ({ type: "button" }),
      {
        tag: "button",
        children: (state) => slotContent(slots.default, { state }) ?? state.option?.label ?? "",
      },
    )
  },
})

/**
 * Picks a BS month, a year at a time. Supports `v-model:value` with a `{ year, month }`, and
 * submits `"YYYY-MM"` under `name`.
 */
export const BsMonthPicker = defineComponent({
  name: "BsMonthPicker",
  inheritAttrs: false,
  props: {
    value: { type: Object as PropType<BsMonth | null>, default: undefined },
    defaultValue: { type: Object as PropType<BsMonth | null>, default: null },
    min: { type: Object as PropType<BsMonth>, default: undefined },
    max: { type: Object as PropType<BsMonth>, default: undefined },
    defaultYear: { type: Number, default: undefined },
    lang: { type: String as PropType<Lang>, default: undefined },
    digits: { type: String as PropType<Lang>, default: undefined },
    today: { type: Date, default: undefined },
    name: { type: String, default: undefined },
    disabled: { type: Boolean, default: false },
  },
  emits: ["value-change", "update:value"],
  setup(props, { emit, attrs }) {
    const settings = useNepaliUI()
    const inner = ref<BsMonth | null>(props.defaultValue)
    const current = () => (props.value === undefined ? inner.value : props.value)
    const year = ref(props.defaultYear ?? initialPickerYear(current(), props.today))
    const pick = (key: string | null) => {
      const next = key ? parseBsMonthKey(key) : null
      emit("value-change", next)
      emit("update:value", next)
      if (props.value === undefined) inner.value = next
    }
    return () => {
      const lang = props.lang ?? settings.lang
      const page = monthPickerPage(year.value, {
        lang,
        digits: props.digits ?? props.lang ?? settings.digits,
        ...(props.min ? { min: props.min } : {}),
        ...(props.max ? { max: props.max } : {}),
        ...(props.today ? { today: props.today } : {}),
      })
      const value = current()
      const step = (direction: "previous" | "next") => {
        const target = page[direction]
        return h(
          "button",
          {
            type: "button",
            "data-slot": `period-picker-${direction}`,
            "aria-label": page.labels[direction],
            "aria-disabled": target === null ? "true" : undefined,
            "data-disabled": target === null ? "" : undefined,
            onClick: () => {
              if (target !== null) year.value = target
            },
          },
          direction === "previous" ? "‹" : "›",
        )
      }
      return h("div", { ...attrs, "data-slot": "bs-month-picker", "data-period-picker": "" }, [
        h("div", { "data-slot": "period-picker-header" }, [
          step("previous"),
          h("h2", { "data-slot": "period-picker-heading", "aria-live": "polite" }, page.heading),
          step("next"),
        ]),
        h(PeriodGrid, {
          "aria-label": page.labels.grid,
          options: page.options,
          value: value ? toBsMonthKey(value) : null,
          disabled: props.disabled,
          "onUpdate:value": pick,
        }),
        props.name
          ? h("input", {
              type: "hidden",
              name: props.name,
              value: value ? toBsMonthKey(value) : "",
            })
          : null,
      ])
    }
  },
})
