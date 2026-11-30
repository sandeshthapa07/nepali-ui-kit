import { cleanup, render, screen } from "@testing-library/svelte"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, test, vi } from "vitest"
import { BsCalendar, BsMonthPicker, PhoneInput } from "../lib/index.js"
import BoundCalendar from "./BoundCalendar.svelte"
import CustomCalendar from "./CustomCalendar.svelte"

afterEach(cleanup)

// Fri 25 April 2025 is 12 Baisakh 2082.
const TODAY = new Date(2025, 3, 25)

describe("BsCalendar (Svelte)", () => {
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

  test("bind:value gets a plain Date", async () => {
    const onPicked = vi.fn()
    render(BoundCalendar, { props: { today: TODAY, onPicked } })
    await userEvent.click(screen.getByRole("gridcell", { name: /15 Baisakh 2082/ }))
    const picked = onPicked.mock.lastCall?.[0] as Date | undefined
    expect(picked?.getDate()).toBe(28)
    expect(screen.getByRole("gridcell", { selected: true }).textContent).toBe("15")
  })

  test("range mode and keyboard paging", async () => {
    const onPicked = vi.fn()
    render(BoundCalendar, { props: { today: TODAY, mode: "range", onPicked } })
    await userEvent.click(screen.getByRole("gridcell", { name: /10 Baisakh 2082/ }))
    await userEvent.click(screen.getByRole("gridcell", { name: /12 Baisakh 2082/ }))
    const range = onPicked.mock.lastCall?.[0] as { from: Date; to: Date }
    expect([range.from.getDate(), range.to.getDate()]).toEqual([23, 25])
    await userEvent.keyboard("{PageDown}")
    expect(screen.getByRole("heading").textContent).toBe("Jestha 2082")
  })

  test("custom layout through snippets, Nepali from the provider", () => {
    render(CustomCalendar, { props: { today: TODAY } })
    expect(screen.getByRole("heading").textContent).toBe("अप्रिल – मे २०२५")
    expect(screen.getByRole("gridcell", { selected: true }).textContent).toBe("१२/२५")
  })
})

describe("BsMonthPicker (Svelte)", () => {
  test("pages years and picks a month", async () => {
    const onValueChange = vi.fn()
    const { container } = render(BsMonthPicker, {
      props: { lang: "en", today: TODAY, name: "month", onValueChange },
    })
    await userEvent.click(screen.getByRole("button", { name: "Next year" }))
    await userEvent.click(screen.getByRole("option", { name: "Shrawan 2083" }))
    expect(onValueChange).toHaveBeenLastCalledWith({ year: 2083, month: 4 })
    expect(container.querySelector<HTMLInputElement>('input[name="month"]')?.value).toBe("2083-04")
  })
})

describe("PhoneInput (Svelte)", () => {
  test("operator badge and +977 hidden value", async () => {
    const onStatusChange = vi.fn()
    const { container } = render(PhoneInput, {
      props: { lang: "en", name: "phone", onStatusChange },
    })
    await userEvent.type(screen.getByRole("textbox"), "9801234567")
    expect(screen.getByText("Ncell")).toBeTruthy()
    expect(container.querySelector<HTMLInputElement>('input[name="phone"]')?.value).toBe(
      "+9779801234567",
    )
    expect(onStatusChange).toHaveBeenLastCalledWith(expect.objectContaining({ valid: true }))
  })
})
