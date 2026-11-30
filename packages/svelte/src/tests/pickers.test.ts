import { cleanup, render, screen, waitFor } from "@testing-library/svelte"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, test, vi } from "vitest"
import {
  BsYearPicker,
  FiscalYearPicker,
  NepaliDatePicker,
  NepaliDateRangePicker,
} from "../lib/index.js"

afterEach(cleanup)

// Fri 25 April 2025 is 12 Baisakh 2082, in FY 2081/82.
const TODAY = new Date(2025, 3, 25)

describe("BsYearPicker (Svelte)", () => {
  test("pages of twelve", async () => {
    const onValueChange = vi.fn()
    render(BsYearPicker, { props: { lang: "en", today: TODAY, onValueChange } })
    expect(screen.getAllByRole("option")).toHaveLength(12)
    expect(screen.getByRole("heading").textContent).toBe("2072 – 2083")
    expect(screen.getByRole("button", { name: "Later years" }).getAttribute("aria-disabled")).toBe(
      "true",
    )
    expect(screen.getByRole("option", { name: "2082" }).hasAttribute("data-current")).toBe(true)
    await userEvent.click(screen.getByRole("option", { name: "2080" }))
    expect(onValueChange).toHaveBeenLastCalledWith(2080)
  })
})

describe("FiscalYearPicker (Svelte)", () => {
  test("marks the current fiscal year and names each one in full", async () => {
    const onValueChange = vi.fn()
    const { container } = render(FiscalYearPicker, {
      props: { lang: "en", today: TODAY, name: "fy", onValueChange },
    })
    const current = screen.getByRole("option", { name: "FY 2081/2082" })
    expect(current.hasAttribute("data-current")).toBe(true)
    expect(current.textContent).toBe("2081/82")
    await userEvent.click(current)
    expect(onValueChange).toHaveBeenLastCalledWith(2081)
    expect(container.querySelector<HTMLInputElement>('input[name="fy"]')?.value).toBe("2081")
    expect(container.querySelector('[data-slot="fiscal-year-picker"]')).toBeTruthy()
  })
})

describe("NepaliDatePicker (Svelte)", () => {
  test("opens, picks a day, closes and submits AD ISO", async () => {
    const { container } = render(NepaliDatePicker, {
      props: { lang: "en", name: "date", today: TODAY, defaultValue: TODAY },
    })
    const trigger = screen.getByRole("button", { name: "12 Baisakh 2082" })
    await userEvent.click(trigger)
    await userEvent.click(await screen.findByRole("gridcell", { name: /20 Baisakh 2082/ }))
    expect(trigger.textContent?.trim()).toBe("20 Baisakh 2082")
    await waitFor(() => expect(trigger.getAttribute("aria-expanded")).toBe("false"))
    const hidden = container.querySelector<HTMLInputElement>('input[name="date"]')
    expect(hidden?.value).toBe("2025-05-03")
  })
})

describe("NepaliDateRangePicker (Svelte)", () => {
  test("a preset picks a BS month and submits AD ends", async () => {
    const { container } = render(NepaliDateRangePicker, {
      props: {
        lang: "en",
        today: TODAY,
        startName: "from",
        endName: "to",
        presets: ["this-month"],
      },
    })
    await userEvent.click(screen.getByRole("button", { name: "Pick a date range" }))
    const preset = await screen.findByRole("button", { name: "This month" })
    expect(preset.getAttribute("data-slot")).toBe("nepali-date-range-preset")
    await userEvent.click(preset)
    expect(container.querySelector<HTMLInputElement>('input[name="from"]')?.value).toBe(
      "2025-04-14",
    )
    expect(container.querySelector<HTMLInputElement>('input[name="to"]')?.value).toBe("2025-05-14")
    expect(screen.getByRole("button", { name: /1 Bai 2082 – 31 Bai 2082/ })).toBeTruthy()
  })

  test("two presses on the calendar pick a range and close", async () => {
    const onValueChange = vi.fn()
    render(NepaliDateRangePicker, {
      props: { lang: "en", today: TODAY, presets: false, onValueChange },
    })
    const trigger = screen.getByRole("button", { name: "Pick a date range" })
    await userEvent.click(trigger)
    expect(document.querySelector('[data-slot="nepali-date-range-presets"]')).toBeNull()
    await userEvent.click(await screen.findByRole("gridcell", { name: /10 Baisakh 2082/ }))
    await userEvent.click(screen.getByRole("gridcell", { name: /12 Baisakh 2082/ }))
    const range = onValueChange.mock.lastCall?.[0] as { from: Date; to: Date }
    expect([range.from.getDate(), range.to.getDate()]).toEqual([23, 25])
    await waitFor(() => expect(trigger.getAttribute("aria-expanded")).toBe("false"))
  })
})
