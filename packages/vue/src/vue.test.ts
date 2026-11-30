import userEvent from "@testing-library/user-event"
import { cleanup, render, screen } from "@testing-library/vue"
import { afterEach, describe, expect, test } from "vitest"
import { defineComponent, h, ref } from "vue"
import {
  BsCalendar,
  BsCalendarDay,
  BsCalendarGrid,
  BsCalendarHeading,
  BsCalendarWeeks,
  BsMonthPicker,
  NepaliUIProvider,
  PhoneInput,
} from "./index"

afterEach(cleanup)

// Fri 25 April 2025 is 12 Baisakh 2082.
const TODAY = new Date(2025, 3, 25)

describe("BsCalendar (Vue)", () => {
  test("renders the BS month with the same data-slots as React", () => {
    const { container } = render(BsCalendar, {
      props: { lang: "en", defaultValue: TODAY, today: TODAY },
    })
    expect(screen.getByRole("heading").textContent).toBe("Baisakh 2082")
    const selected = screen.getByRole("gridcell", { selected: true })
    expect(selected.textContent).toBe("12")
    expect(selected.getAttribute("data-slot")).toBe("bs-calendar-day")
    expect(container.querySelector('[data-slot="bs-calendar"]')).toBeTruthy()
  })

  test("v-model:value gets a plain Date", async () => {
    const picked = ref<Date | null>(null)
    const App = defineComponent(
      () => () =>
        h(BsCalendar, {
          lang: "en",
          today: TODAY,
          defaultMonth: "2082-01",
          value: picked.value,
          "onUpdate:value": (value: Date | null) => {
            picked.value = value
          },
        }),
    )
    render(App)
    await userEvent.click(screen.getByRole("gridcell", { name: /15 Baisakh 2082/ }))
    expect(picked.value?.getDate()).toBe(28)
    expect(screen.getByRole("gridcell", { selected: true }).textContent).toBe("15")
  })

  test("range mode and keyboard paging", async () => {
    const range = ref<{ from: Date; to: Date } | null>(null)
    render(
      defineComponent(
        () => () =>
          h(BsCalendar, {
            lang: "en",
            mode: "range",
            today: TODAY,
            defaultMonth: "2082-01",
            "onUpdate:range": (value: { from: Date; to: Date }) => {
              range.value = value
            },
          }),
      ),
    )
    await userEvent.click(screen.getByRole("gridcell", { name: /10 Baisakh 2082/ }))
    await userEvent.click(screen.getByRole("gridcell", { name: /12 Baisakh 2082/ }))
    expect(range.value?.from.getDate()).toBe(23)
    expect(range.value?.to.getDate()).toBe(25)
    await userEvent.keyboard("{PageDown}")
    expect(screen.getByRole("heading").textContent).toBe("Jestha 2082")
  })

  test("custom layout through slots, Nepali from the provider", () => {
    render(
      defineComponent(
        () => () =>
          h(NepaliUIProvider, { lang: "ne" }, () =>
            h(BsCalendar, { defaultValue: TODAY, today: TODAY }, () => [
              h(BsCalendarHeading, null, {
                default: ({ state }: { state: { adLabel: string } }) => state.adLabel,
              }),
              h(BsCalendarGrid, null, () =>
                h(BsCalendarWeeks, null, {
                  default: ({ cell }: { cell: { key: string } }) =>
                    h(
                      BsCalendarDay,
                      { value: cell.key },
                      {
                        default: ({ state }: { state: { label: string; adLabel: string } }) =>
                          `${state.label}/${state.adLabel}`,
                      },
                    ),
                }),
              ),
            ]),
          ),
      ),
    )
    expect(screen.getByRole("heading").textContent).toBe("अप्रिल – मे २०२५")
    expect(screen.getByRole("gridcell", { selected: true }).textContent).toBe("१२/२५")
  })
})

describe("BsMonthPicker (Vue)", () => {
  test("pages years and picks a month", async () => {
    const value = ref<{ year: number; month: number } | null>(null)
    const { container } = render(
      defineComponent(
        () => () =>
          h(BsMonthPicker, {
            lang: "en",
            today: TODAY,
            name: "month",
            value: value.value,
            "onUpdate:value": (next: { year: number; month: number }) => {
              value.value = next
            },
          }),
      ),
    )
    await userEvent.click(screen.getByRole("button", { name: "Next year" }))
    await userEvent.click(screen.getByRole("option", { name: "Shrawan 2083" }))
    expect(value.value).toEqual({ year: 2083, month: 4 })
    expect(container.querySelector<HTMLInputElement>('input[name="month"]')?.value).toBe("2083-04")
  })
})

describe("PhoneInput (Vue)", () => {
  test("operator badge and +977 hidden value", async () => {
    const { container } = render(PhoneInput, { props: { lang: "en", name: "phone" } })
    await userEvent.type(screen.getByRole("textbox"), "9801234567")
    expect(screen.getByText("Ncell")).toBeTruthy()
    expect(container.querySelector<HTMLInputElement>('input[name="phone"]')?.value).toBe(
      "+9779801234567",
    )
  })
})
