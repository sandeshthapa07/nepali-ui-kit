import { formatBs, type Lang, type Pattern, toIsoDate } from "@nepali-ui/core"
import { Popover, PopoverContent, PopoverTrigger } from "@ui-sdk/vue/popover"
import {
  defineComponent,
  h,
  type InjectionKey,
  inject,
  type PropType,
  provide,
  ref,
  type Slot,
} from "vue"
import { BsCalendar, calendarSettingsProps, pickCalendarSettings } from "./bs-calendar"
import { useNepaliUI } from "./provider"

type DatePickerContext = {
  readonly value: Date | null
  setValue: (value: Date | null) => void
  /** The calendar's settings, with `lang` resolved. */
  readonly calendar: Record<string, unknown> & { lang: Lang; digits?: Lang }
  readonly format: Pattern
  readonly placeholder: string
  readonly name: string | undefined
  readonly closeOnSelect: boolean
  close: () => void
}

const DatePickerKey: InjectionKey<DatePickerContext> = Symbol("nepali-date-picker")

function useDatePicker(part: string): DatePickerContext {
  const context = inject(DatePickerKey, null)
  if (!context) throw new Error(`${part} must be used inside <NepaliDatePicker>.`)
  return context
}

const slotContent = (slot: Slot | undefined, scope: Record<string, unknown>) =>
  slot ? slot(scope) : undefined

/** An open state a parent can control with `v-model:open`, or leave to the component. */
export function useOpen(
  props: { open: boolean | undefined; defaultOpen: boolean | undefined },
  emit: (event: "open-change" | "update:open", open: boolean) => void,
) {
  const inner = ref(props.defaultOpen ?? false)
  return {
    get: () => props.open ?? inner.value,
    set: (next: boolean) => {
      emit("open-change", next)
      emit("update:open", next)
      if (props.open === undefined) inner.value = next
    },
  }
}

/**
 * A button that opens a BS calendar in a ui-sdk Popover. Without content it renders the trigger,
 * the popover and a hidden input when `name` is set. Supports `v-model:value` (a plain `Date`)
 * and `v-model:open`, and takes every `BsCalendar` setting, like `min`, `max` and `events`.
 */
export const NepaliDatePicker = defineComponent({
  name: "NepaliDatePicker",
  props: {
    ...calendarSettingsProps,
    value: { type: Date as PropType<Date | null>, default: undefined },
    defaultValue: { type: Date as PropType<Date | null>, default: null },
    open: { type: Boolean, default: undefined },
    defaultOpen: { type: Boolean, default: undefined },
    /** How the trigger writes the day. Default `"long"` (१२ बैशाख २०८२). */
    format: { type: String as PropType<Pattern>, default: "long" },
    /** Shown in the trigger before a day is picked. */
    placeholder: { type: String, default: undefined },
    /** Submits the day as AD `"YYYY-MM-DD"` under this name, through a hidden input. */
    name: { type: String, default: undefined },
    /** Close the popover once a day is picked. Default `true`. */
    closeOnSelect: { type: Boolean, default: true },
  },
  emits: ["value-change", "update:value", "open-change", "update:open"],
  setup(props, { emit, slots }) {
    const settings = useNepaliUI()
    const inner = ref<Date | null>(props.defaultValue)
    const open = useOpen(props, emit)
    const lang = () => props.lang ?? settings.lang
    const context: DatePickerContext = {
      get value() {
        return props.value === undefined ? inner.value : props.value
      },
      setValue: (next) => {
        emit("value-change", next)
        emit("update:value", next)
        if (props.value === undefined) inner.value = next
      },
      get calendar() {
        return { ...pickCalendarSettings(props), lang: lang() }
      },
      get format() {
        return props.format
      },
      get placeholder() {
        return props.placeholder ?? (lang() === "ne" ? "मिति छान्नुहोस्" : "Pick a date")
      },
      get name() {
        return props.name
      },
      get closeOnSelect() {
        return props.closeOnSelect
      },
      close: () => open.set(false),
    }
    provide(DatePickerKey, context)
    return () =>
      h(
        Popover,
        { open: open.get(), onOpenChange: (next: boolean) => open.set(next) },
        () =>
          slotContent(slots.default, {}) ?? [
            h(NepaliDatePickerTrigger),
            h(NepaliDatePickerContent),
            h(NepaliDatePickerHidden),
          ],
      )
  },
})

/**
 * Opens the calendar. Shows the picked day in `format`, or the placeholder; its default slot
 * receives `{ value, label }`.
 */
export const NepaliDatePickerTrigger = defineComponent({
  name: "NepaliDatePickerTrigger",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    const picker = useDatePicker("NepaliDatePickerTrigger")
    return () => {
      const { lang, digits } = picker.calendar
      const label = picker.value
        ? formatBs(picker.value, picker.format, { lang, digits: digits ?? lang })
        : null
      return h(
        PopoverTrigger,
        {
          "data-nepali-date-picker-trigger": "",
          "data-placeholder": picker.value ? undefined : "",
          ...attrs,
        },
        () =>
          slotContent(slots.default, { value: picker.value, label }) ?? label ?? picker.placeholder,
      )
    }
  },
})

/**
 * The popover with the calendar. Its default slot adds content after the calendar, like a Today
 * button. The `calendar` slot replaces the calendar: it receives `{ props }` to pass to your own
 * `BsCalendar`. `calendarProps` go to the calendar.
 */
export const NepaliDatePickerContent = defineComponent({
  name: "NepaliDatePickerContent",
  inheritAttrs: false,
  props: {
    calendarProps: { type: Object as PropType<Record<string, unknown>>, default: undefined },
  },
  setup(props, { slots, attrs }) {
    const picker = useDatePicker("NepaliDatePickerContent")
    return () => {
      const calendar = {
        ...picker.calendar,
        ...props.calendarProps,
        value: picker.value,
        onValueChange: (next: Date | null, details: { reason: string }) => {
          picker.setValue(next)
          if (picker.closeOnSelect && next && details.reason === "item-press") picker.close()
        },
      }
      return h(PopoverContent, { "data-nepali-date-picker-content": "", ...attrs }, () => [
        slotContent(slots.calendar, { props: calendar }) ?? h(BsCalendar, calendar),
        slotContent(slots.default, {}),
      ])
    }
  },
})

/** Submits the picked day as AD `"YYYY-MM-DD"` under the picker's `name`. Renders nothing without one. */
export const NepaliDatePickerHidden = defineComponent({
  name: "NepaliDatePickerHidden",
  inheritAttrs: false,
  setup(_, { attrs }) {
    const picker = useDatePicker("NepaliDatePickerHidden")
    return () =>
      picker.name
        ? h("input", {
            ...attrs,
            type: "hidden",
            name: picker.name,
            value: picker.value ? toIsoDate(picker.value) : "",
            "data-slot": "nepali-date-picker-hidden",
          })
        : null
  },
})
