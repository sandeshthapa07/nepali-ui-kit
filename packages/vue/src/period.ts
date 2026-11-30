import { type BsMonth, type Lang, parseBsMonthKey, toBsMonthKey } from "@nepali-ui/core"
import {
  fiscalYearPickerPage,
  initialFiscalPageStart,
  initialPickerYear,
  initialYearPageStart,
  monthPickerPage,
  type PeriodOption,
  type PeriodPage,
  periodGrid,
  yearPickerPage,
} from "@nepali-ui/primitives"
import { type PrimitiveHandle, usePart, usePrimitive } from "@ui-sdk/vue/primitive"
import {
  computed,
  defineComponent,
  Fragment,
  h,
  type InjectionKey,
  inject,
  type PropType,
  provide,
  ref,
  type Slot,
  type Slots,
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

// Paged pickers: a heading with Previous and Next above a PeriodGrid.

type PickerContext = {
  readonly page: PeriodPage
  readonly value: string | null
  readonly disabled: boolean
  pick: (key: string | null) => void
  go: (direction: "previous" | "next") => void
}

const PickerKey: InjectionKey<PickerContext> = Symbol("period-picker")

function usePicker(part: string): PickerContext {
  const context = inject(PickerKey, null)
  if (!context) throw new Error(`${part} must be used inside a month, year or fiscal year picker.`)
  return context
}

/** Renders a picker's root: its slot content (or the default layout) and the hidden input. */
function renderPicker(
  slot: string,
  context: PickerContext,
  name: string | undefined,
  attrs: Record<string, unknown>,
  slots: Slots,
) {
  return h("div", { ...attrs, "data-slot": slot, "data-period-picker": "" }, [
    slotContent(slots.default, { value: context.value }) ?? [
      h("div", { "data-slot": "period-picker-header" }, [
        h(PeriodPickerPrevious),
        h(PeriodPickerHeading),
        h(PeriodPickerNext),
      ]),
      h(PeriodPickerGrid),
    ],
    name ? h("input", { type: "hidden", name, value: context.value ?? "" }) : null,
  ])
}

/** The page shown: a year, or a span of years. Its default slot receives `{ state }` with `label`. */
export const PeriodPickerHeading = defineComponent({
  name: "PeriodPickerHeading",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    const picker = usePicker("PeriodPickerHeading")
    return () =>
      h(
        "h2",
        { "data-slot": "period-picker-heading", "aria-live": "polite", ...attrs },
        slotContent(slots.default, { state: { label: picker.page.heading } }) ??
          picker.page.heading,
      )
  },
})

function stepPart(direction: "previous" | "next") {
  return defineComponent({
    name: direction === "previous" ? "PeriodPickerPrevious" : "PeriodPickerNext",
    inheritAttrs: false,
    setup(_, { slots, attrs }) {
      const picker = usePicker(
        direction === "previous" ? "PeriodPickerPrevious" : "PeriodPickerNext",
      )
      return () => {
        const disabled = picker.page[direction] === null
        const onClick = attrs.onClick as ((event: MouseEvent) => void) | undefined
        return h(
          "button",
          {
            type: "button",
            "data-slot": `period-picker-${direction}`,
            "aria-label": picker.page.labels[direction],
            "aria-disabled": disabled ? "true" : undefined,
            "data-disabled": disabled ? "" : undefined,
            ...attrs,
            onClick: (event: MouseEvent) => {
              onClick?.(event)
              if (!event.defaultPrevented) picker.go(direction)
            },
          },
          slotContent(slots.default, { state: { disabled } }) ??
            (direction === "previous" ? "‹" : "›"),
        )
      }
    },
  })
}

/** Shows the page before. */
export const PeriodPickerPrevious = stepPart("previous")
/** Shows the page after. */
export const PeriodPickerNext = stepPart("next")

/** The page's options, a `PeriodGrid`. Takes its attrs, like `columns`, and its `{ option }` slot. */
export const PeriodPickerGrid = defineComponent({
  name: "PeriodPickerGrid",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    const picker = usePicker("PeriodPickerGrid")
    return () =>
      h(
        PeriodGrid,
        {
          "aria-label": picker.page.labels.grid,
          disabled: picker.disabled,
          ...attrs,
          options: picker.page.options,
          value: picker.value,
          "onUpdate:value": (key: string | null) => picker.pick(key),
        },
        slots,
      )
  },
})

const baseProps = {
  lang: { type: String as PropType<Lang>, default: undefined },
  digits: { type: String as PropType<Lang>, default: undefined },
  /** The day that counts as today, for `data-current`. Default: now. */
  today: { type: Date, default: undefined },
  /** Submits the value under this name, through a hidden input. */
  name: { type: String, default: undefined },
  disabled: { type: Boolean, default: false },
} as const

/** A value a parent can control with `v-model:value`, or leave to the component. */
function useValue<T>(
  props: { value: T | undefined },
  initial: T,
  emit: (event: "value-change" | "update:value", value: T) => void,
) {
  const inner = ref(initial) as { value: T }
  return {
    get: () => (props.value === undefined ? inner.value : props.value),
    set: (next: T) => {
      emit("value-change", next)
      emit("update:value", next)
      if (props.value === undefined) inner.value = next
    },
  }
}

/**
 * Picks a BS month, a year at a time. Supports `v-model:value` with a `{ year, month }`, and
 * submits `"YYYY-MM"` under `name`. Lay it out yourself with the `PeriodPicker*` parts.
 */
export const BsMonthPicker = defineComponent({
  name: "BsMonthPicker",
  inheritAttrs: false,
  props: {
    ...baseProps,
    value: { type: Object as PropType<BsMonth | null>, default: undefined },
    defaultValue: { type: Object as PropType<BsMonth | null>, default: null },
    min: { type: Object as PropType<BsMonth>, default: undefined },
    max: { type: Object as PropType<BsMonth>, default: undefined },
    /** The year shown first. Default: the value's year, else this year. */
    defaultYear: { type: Number, default: undefined },
  },
  emits: ["value-change", "update:value"],
  setup(props, { emit, attrs, slots }) {
    const settings = useNepaliUI()
    const value = useValue<BsMonth | null>(props, props.defaultValue, emit)
    const year = ref(props.defaultYear ?? initialPickerYear(value.get(), props.today))
    const page = computed(() => {
      const lang = props.lang ?? settings.lang
      return monthPickerPage(year.value, {
        lang,
        digits: props.digits ?? props.lang ?? settings.digits,
        ...(props.min ? { min: props.min } : {}),
        ...(props.max ? { max: props.max } : {}),
        ...(props.today ? { today: props.today } : {}),
      })
    })
    const context: PickerContext = {
      get page() {
        return page.value
      },
      get value() {
        const current = value.get()
        return current ? toBsMonthKey(current) : null
      },
      get disabled() {
        return props.disabled
      },
      pick: (key) => value.set(key ? parseBsMonthKey(key) : null),
      go: (direction) => {
        const target = page.value[direction]
        if (target !== null) year.value = target
      },
    }
    provide(PickerKey, context)
    return () => renderPicker("bs-month-picker", context, props.name, attrs, slots)
  },
})

/** Picks a BS year from pages of twelve. Supports `v-model:value`; submits `"YYYY"` under `name`. */
export const BsYearPicker = defineComponent({
  name: "BsYearPicker",
  inheritAttrs: false,
  props: {
    ...baseProps,
    value: { type: Number as PropType<number | null>, default: undefined },
    defaultValue: { type: Number as PropType<number | null>, default: null },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    /** Years per page. Default `12`. */
    pageSize: { type: Number, default: 12 },
  },
  emits: ["value-change", "update:value"],
  setup(props, { emit, attrs, slots }) {
    const settings = useNepaliUI()
    const value = useValue<number | null>(props, props.defaultValue, emit)
    const pageOptions = () => ({
      lang: props.lang ?? settings.lang,
      digits: props.digits ?? props.lang ?? settings.digits,
      pageSize: props.pageSize,
      ...(props.min !== undefined ? { min: props.min } : {}),
      ...(props.max !== undefined ? { max: props.max } : {}),
      ...(props.today ? { today: props.today } : {}),
    })
    const start = ref(initialYearPageStart(value.get(), pageOptions()))
    const page = computed(() => yearPickerPage(start.value, pageOptions()))
    const context = yearContext(page, value, start, () => props.disabled)
    provide(PickerKey, context)
    return () => renderPicker("bs-year-picker", context, props.name, attrs, slots)
  },
})

function yearContext(
  page: { readonly value: PeriodPage },
  value: { get: () => number | null; set: (next: number | null) => void },
  start: { value: number },
  disabled: () => boolean,
): PickerContext {
  return {
    get page() {
      return page.value
    },
    get value() {
      const current = value.get()
      return current === null ? null : String(current)
    },
    get disabled() {
      return disabled()
    },
    pick: (key) => value.set(key ? Number(key) : null),
    go: (direction) => {
      const target = page.value[direction]
      if (target !== null) start.value = target
    },
  }
}

/**
 * Picks a Nepali fiscal year (Shrawan to Asar), such as आ.व. २०८२/८३, from pages of twelve.
 * Supports `v-model:value` with the starting BS year, which it submits under `name`.
 */
export const FiscalYearPicker = defineComponent({
  name: "FiscalYearPicker",
  inheritAttrs: false,
  props: {
    ...baseProps,
    /** The fiscal year, named by the BS year it starts in: `2082` is FY 2082/83. */
    value: { type: Number as PropType<number | null>, default: undefined },
    defaultValue: { type: Number as PropType<number | null>, default: null },
    min: { type: Number, default: undefined },
    max: { type: Number, default: undefined },
    pageSize: { type: Number, default: 12 },
    /** How each year is written. Default `"short"` (२०८२/८३). */
    yearStyle: { type: String as PropType<"short" | "padded" | "full">, default: "short" },
    /** Adds आ.व. or FY before each year. Default `false`. */
    showPrefix: { type: Boolean, default: false },
    /** BS month a fiscal year starts in. Default 4, Shrawan. */
    startMonth: { type: Number, default: undefined },
  },
  emits: ["value-change", "update:value"],
  setup(props, { emit, attrs, slots }) {
    const settings = useNepaliUI()
    const value = useValue<number | null>(props, props.defaultValue, emit)
    const pageOptions = () => ({
      lang: props.lang ?? settings.lang,
      digits: props.digits ?? props.lang ?? settings.digits,
      pageSize: props.pageSize,
      style: props.yearStyle,
      showPrefix: props.showPrefix,
      ...(props.startMonth ? { startMonth: props.startMonth } : {}),
      ...(props.min !== undefined ? { min: props.min } : {}),
      ...(props.max !== undefined ? { max: props.max } : {}),
      ...(props.today ? { today: props.today } : {}),
    })
    const start = ref(initialFiscalPageStart(value.get(), pageOptions()))
    const page = computed(() => fiscalYearPickerPage(start.value, pageOptions()))
    const context = yearContext(page, value, start, () => props.disabled)
    provide(PickerKey, context)
    return () => renderPicker("fiscal-year-picker", context, props.name, attrs, slots)
  },
})
