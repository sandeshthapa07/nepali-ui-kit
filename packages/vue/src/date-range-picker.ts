import {
  formatBs,
  getRangePresets,
  type Lang,
  type Pattern,
  type RangePreset,
  type RangePresetId,
  toIsoDate,
} from "@nepali-ui/core"
import type { BsDateRange } from "@nepali-ui/primitives"
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/vue/popover"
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
} from "vue"
import { BsCalendar, calendarSettingsProps, pickCalendarSettings } from "./bs-calendar"
import { useOpen } from "./date-picker"
import { useNepaliUI } from "./provider"

type RangeContext = {
  readonly range: BsDateRange | null
  setRange: (range: BsDateRange | null) => void
  readonly calendar: Record<string, unknown> & { lang: Lang; digits?: Lang }
  readonly presets: RangePreset[]
  readonly format: Pattern
  readonly placeholder: string
  readonly closeOnSelect: boolean
  readonly startName: string | undefined
  readonly endName: string | undefined
  close: () => void
}

const RangeKey: InjectionKey<RangeContext> = Symbol("nepali-date-range-picker")

function useRange(part: string): RangeContext {
  const context = inject(RangeKey, null)
  if (!context) throw new Error(`${part} must be used inside <NepaliDateRangePicker>.`)
  return context
}

const slotContent = (slot: Slot | undefined, scope: Record<string, unknown>) =>
  slot ? slot(scope) : undefined

/**
 * Picks a range of BS days in a ui-sdk Popover, with presets such as "this month" and "this fiscal
 * year". Without content it renders the trigger, the popover and the hidden inputs. Supports
 * `v-model:value` (`{ from, to }`, both ends included) and `v-model:open`.
 */
export const NepaliDateRangePicker = defineComponent({
  name: "NepaliDateRangePicker",
  props: {
    ...calendarSettingsProps,
    value: { type: Object as PropType<BsDateRange | null>, default: undefined },
    defaultValue: { type: Object as PropType<BsDateRange | null>, default: null },
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: undefined },
    /**
     * Shortcuts beside the calendar: ids of ready-made ones (BS months and Nepal's fiscal year),
     * your own `{ id, label, range }`, or `false` for none. Default: every ready-made one.
     */
    presets: {
      type: [Array, Boolean] as PropType<readonly (RangePresetId | RangePreset)[] | false>,
      default: undefined,
    },
    /** How the trigger writes each end. Default `"medium"`. */
    format: { type: String as PropType<Pattern>, default: "medium" },
    placeholder: { type: String, default: undefined },
    /** Close once both ends are picked. Default `true`. */
    closeOnSelect: { type: Boolean, default: true },
    /** Submit the ends as AD `"YYYY-MM-DD"` under these names, through hidden inputs. */
    startName: { type: String, default: undefined },
    endName: { type: String, default: undefined },
  },
  emits: ["value-change", "update:value", "open-change", "update:open"],
  setup(props, { emit, slots }) {
    const settings = useNepaliUI()
    const inner = ref<BsDateRange | null>(props.defaultValue)
    const open = useOpen(props, emit)
    const lang = () => props.lang ?? settings.lang
    const presets = computed(() => {
      const list = props.presets
      if (list === false) return []
      const ids = (list ?? []).filter((item): item is RangePresetId => typeof item === "string")
      const ready = getRangePresets({
        lang: lang(),
        ...(list ? { ids } : {}),
        ...(props.today ? { today: props.today } : {}),
      })
      if (!list) return ready
      return list.flatMap((item) =>
        typeof item === "string" ? ready.filter((preset) => preset.id === item) : [item],
      )
    })
    const context: RangeContext = {
      get range() {
        return props.value === undefined ? inner.value : props.value
      },
      setRange: (next) => {
        emit("value-change", next)
        emit("update:value", next)
        if (props.value === undefined) inner.value = next
      },
      get calendar() {
        return { ...pickCalendarSettings(props), lang: lang() }
      },
      get presets() {
        return presets.value
      },
      get format() {
        return props.format
      },
      get placeholder() {
        return props.placeholder ?? (lang() === "ne" ? "मिति दायरा छान्नुहोस्" : "Pick a date range")
      },
      get closeOnSelect() {
        return props.closeOnSelect
      },
      get startName() {
        return props.startName
      },
      get endName() {
        return props.endName
      },
      close: () => open.set(false),
    }
    provide(RangeKey, context)
    return () =>
      h(
        Popover,
        { open: open.get(), onOpenChange: (next: boolean) => open.set(next) },
        () =>
          slotContent(slots.default, {}) ?? [
            h(NepaliDateRangePickerTrigger),
            h(NepaliDateRangePickerContent),
            h(NepaliDateRangePickerHidden),
          ],
      )
  },
})

/** Opens the picker. Shows "from – to" in `format`, or the placeholder; its slot gets `{ value, label }`. */
export const NepaliDateRangePickerTrigger = defineComponent({
  name: "NepaliDateRangePickerTrigger",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    const picker = useRange("NepaliDateRangePickerTrigger")
    return () => {
      const { lang, digits } = picker.calendar
      const write = (date: Date) => formatBs(date, picker.format, { lang, digits: digits ?? lang })
      const range = picker.range
      const label = range ? `${write(range.from)} – ${write(range.to)}` : null
      return h(
        PopoverTrigger,
        {
          "data-nepali-date-range-picker-trigger": "",
          "data-placeholder": range ? undefined : "",
          ...attrs,
        },
        () => slotContent(slots.default, { value: range, label }) ?? label ?? picker.placeholder,
      )
    }
  },
})

/** The popover. Holds the presets and the calendar, or your own layout of them in its slot. */
export const NepaliDateRangePickerContent = defineComponent({
  name: "NepaliDateRangePickerContent",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    useRange("NepaliDateRangePickerContent")
    return () =>
      h(
        PopoverContent,
        { "data-nepali-date-range-picker-content": "", ...attrs },
        () =>
          slotContent(slots.default, {}) ?? [
            h(NepaliDateRangePickerPresets),
            h(NepaliDateRangePickerCalendar),
          ],
      )
  },
})

function monthOf(date: Date): string {
  return formatBs(date, "YYYY-MM", { lang: "en" })
}

/**
 * The range calendar, wired to the picker. Attrs go to the calendar. Its default slot replaces
 * the calendar with your own: it receives `{ props }` to pass to a `BsCalendar`.
 */
export const NepaliDateRangePickerCalendar = defineComponent({
  name: "NepaliDateRangePickerCalendar",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    const picker = useRange("NepaliDateRangePickerCalendar")
    return () => {
      const range = picker.range
      const calendar: Record<string, unknown> = {
        ...picker.calendar,
        ...(range ? { defaultMonth: monthOf(range.from) } : {}),
        ...attrs,
        mode: "range",
        range,
        onRangeChange: (next: BsDateRange | null, details: { reason: string }) => {
          picker.setRange(next)
          if (picker.closeOnSelect && next && details.reason === "item-press") picker.close()
        },
      }
      return slotContent(slots.default, { props: calendar }) ?? h(BsCalendar, calendar)
    }
  },
})

/** The preset buttons. Its default slot receives `{ preset }` to render each one yourself. */
export const NepaliDateRangePickerPresets = defineComponent({
  name: "NepaliDateRangePickerPresets",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    const picker = useRange("NepaliDateRangePickerPresets")
    return () =>
      picker.presets.length === 0
        ? null
        : h(
            "div",
            {
              role: "group",
              "aria-label": picker.calendar.lang === "en" ? "Presets" : "छिटो छनोट",
              ...attrs,
              "data-slot": "nepali-date-range-presets",
            },
            picker.presets.map((preset) =>
              slots.default
                ? h(Fragment, { key: preset.id }, slots.default({ preset }))
                : h(NepaliDateRangePickerPreset, { key: preset.id, preset }),
            ),
          )
  },
})

/** One preset: picks its range and closes the popover. `data-selected` while it matches the value. */
export const NepaliDateRangePickerPreset = defineComponent({
  name: "NepaliDateRangePickerPreset",
  inheritAttrs: false,
  props: { preset: { type: Object as PropType<RangePreset>, required: true } },
  setup(props, { slots, attrs }) {
    const picker = useRange("NepaliDateRangePickerPreset")
    return () => {
      const { preset } = props
      const range = picker.range
      const selected =
        !!range &&
        toIsoDate(range.from) === toIsoDate(preset.range.from) &&
        toIsoDate(range.to) === toIsoDate(preset.range.to)
      const onClick = attrs.onClick as ((event: MouseEvent) => void) | undefined
      return h(
        "button",
        {
          type: "button",
          "aria-pressed": String(selected),
          ...attrs,
          "data-slot": "nepali-date-range-preset",
          "data-selected": selected ? "" : undefined,
          onClick: (event: MouseEvent) => {
            onClick?.(event)
            if (event.defaultPrevented) return
            picker.setRange(preset.range)
            if (picker.closeOnSelect) picker.close()
          },
        },
        slotContent(slots.default, { state: { preset, selected } }) ?? preset.label,
      )
    }
  },
})

/** Hidden inputs for the ends, as AD `"YYYY-MM-DD"`, under `startName` and `endName`. */
export const NepaliDateRangePickerHidden = defineComponent({
  name: "NepaliDateRangePickerHidden",
  setup() {
    const picker = useRange("NepaliDateRangePickerHidden")
    return () => {
      const range = picker.range
      return [
        picker.startName
          ? h("input", {
              type: "hidden",
              name: picker.startName,
              value: range ? toIsoDate(range.from) : "",
            })
          : null,
        picker.endName
          ? h("input", {
              type: "hidden",
              name: picker.endName,
              value: range ? toIsoDate(range.to) : "",
            })
          : null,
      ]
    }
  },
})
