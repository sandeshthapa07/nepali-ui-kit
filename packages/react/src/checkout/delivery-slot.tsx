"use client"

import { type Lang, toIsoDate } from "@nepali-ui/core"
import {
  DELIVERY_LABELS,
  type DeliverySlot,
  type DeliverySlotValue,
  deliveryDayOptions,
  deliverySlotOptions,
  getDeliverySlots,
  type PeriodOption,
  pickDeliveryDay,
} from "@nepali-ui/primitives"
import type { PartProps } from "@ui-sdk/react/primitive"
import type { CalendarEvent } from "nepali-day-picker/holidays"
import * as React from "react"
import { Part, useControllable } from "../internal"
import { PeriodGrid, PeriodGridOption, type PeriodGridProps } from "../period-picker/period-picker"
import { useNepaliUI } from "../provider"

export { type DeliverySlot, type DeliverySlotValue, getDeliverySlots }

type Context = {
  dayOptions: PeriodOption[]
  slotOptions: PeriodOption[]
  value: DeliverySlotValue | null
  pickDay: (key: string | null) => void
  pickSlot: (key: string | null) => void
  labels: { days: string; slots: string }
  name: string | undefined
}

const SlotContext = React.createContext<Context | null>(null)

function useSlot(part: string): Context {
  const context = React.useContext(SlotContext)
  if (!context) throw new Error(`${part} must be used inside <DeliverySlotPicker>.`)
  return context
}

export type DeliverySlotPickerProps = Omit<
  PartProps<"div", { value: DeliverySlotValue | null }>,
  "defaultValue" | "onChange"
> & {
  value?: DeliverySlotValue | null
  defaultValue?: DeliverySlotValue | null
  onValueChange?: (value: DeliverySlotValue | null) => void
  /** Days offered. Default `7`. */
  days?: number
  /** First day offered, counted from today: `1` starts tomorrow. Default `0`. */
  startOffset?: number
  /** Slots each day. Default `getDeliverySlots(lang)`. */
  slots?: readonly DeliverySlot[]
  /** Holidays in nepali-day-picker's format; holidays can't be picked unless `deliverOnHolidays`. */
  events?: readonly CalendarEvent[]
  deliverOnHolidays?: boolean
  /** Saturdays can't be picked unless this is set. Default `false`. */
  deliverOnSaturdays?: boolean
  /** Days that can't be picked for your own reasons. */
  isDateDisabled?: (date: Date) => boolean
  /** Slots that can't be picked on a day, such as morning on today after 9am. */
  isSlotDisabled?: (date: Date, slot: string) => boolean
  today?: Date
  lang?: Lang
  digits?: Lang
  /** Submits `name.date` (AD `"YYYY-MM-DD"`) and `name.slot`. */
  name?: string
}

/**
 * Pick a delivery day and a time slot. Days are labelled the Nepali way (आज, भोलि, then weekday and
 * BS date); Saturdays and public holidays are skipped unless you say otherwise. Built on two
 * `PeriodGrid`s, so arrow keys work in each.
 */
export function DeliverySlotPicker({
  value: valueProp,
  defaultValue = null,
  onValueChange,
  days = 7,
  startOffset = 0,
  slots,
  events,
  deliverOnHolidays = false,
  deliverOnSaturdays = false,
  isDateDisabled,
  isSlotDisabled,
  today,
  lang: langProp,
  digits: digitsProp,
  name,
  children,
  ...props
}: DeliverySlotPickerProps) {
  const settings = useNepaliUI()
  const lang = langProp ?? settings.lang
  const digits = digitsProp ?? langProp ?? settings.digits
  const [value, setValue] = useControllable(valueProp, defaultValue, onValueChange)
  const dayOptions = deliveryDayOptions({
    days,
    startOffset,
    deliverOnHolidays,
    deliverOnSaturdays,
    lang,
    digits,
    ...(events ? { events } : {}),
    ...(isDateDisabled ? { isDateDisabled } : {}),
    ...(today ? { today } : {}),
  })
  const slotOptions = deliverySlotOptions(slots ?? getDeliverySlots(lang), value, isSlotDisabled)

  const context: Context = {
    dayOptions,
    slotOptions,
    value,
    pickDay: (key) => setValue(pickDeliveryDay(key, value, isSlotDisabled)),
    pickSlot: (key) => {
      if (value) setValue({ date: value.date, slot: key })
    },
    labels: DELIVERY_LABELS[lang],
    name,
  }

  const content =
    children === undefined ? (
      <>
        <DeliveryDays />
        <DeliverySlots />
      </>
    ) : (
      children
    )

  return (
    <SlotContext.Provider value={context}>
      {Part({
        tag: "div",
        slot: "delivery-slot-picker",
        state: { value },
        props: {
          ...props,
          children: (
            <>
              {typeof content === "function" ? content({ value }) : content}
              {name ? (
                <>
                  <input
                    type="hidden"
                    name={`${name}.date`}
                    value={value ? toIsoDate(value.date) : ""}
                  />
                  <input type="hidden" name={`${name}.slot`} value={value?.slot ?? ""} />
                </>
              ) : null}
            </>
          ),
        },
      })}
    </SlotContext.Provider>
  )
}

type GridProps = Omit<PeriodGridProps, "value" | "defaultValue" | "onValueChange" | "options">

/** The days, a `PeriodGrid`. Takes its props, like `columns`, `className` and `renderOption`. */
export function DeliveryDays(props: GridProps) {
  const context = useSlot("DeliveryDays")
  return (
    <PeriodGrid
      aria-label={context.labels.days}
      data-delivery-days=""
      columns={4}
      {...props}
      options={context.dayOptions}
      value={context.value ? toIsoDate(context.value.date) : null}
      onValueChange={context.pickDay}
    />
  )
}

/** The slots of the picked day, a `PeriodGrid`. Disabled until a day is picked. */
export function DeliverySlots(props: GridProps) {
  const context = useSlot("DeliverySlots")
  return (
    <PeriodGrid
      aria-label={context.labels.slots}
      data-delivery-slots=""
      columns={3}
      {...props}
      options={context.slotOptions}
      value={context.value?.slot ?? null}
      onValueChange={context.pickSlot}
    />
  )
}

export { PeriodGridOption as DeliveryOption }
