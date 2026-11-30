import { act, cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, test, vi } from "vitest"
import { BsCalendar, BsCalendarEvents, BsCalendarHeading } from "./bs-calendar/bs-calendar"
import { AmountInWords } from "./currency-input/currency-input"
import { NepaliIdInput } from "./id-input/id-input"
import { BsMonthPicker, BsYearPicker, FiscalYearPicker } from "./period-picker/period-picker"

afterEach(cleanup)

// Fri 25 April 2025 is 12 Baisakh 2082, in FY 2081/82.
const TODAY = new Date(2025, 3, 25)

describe("<BsMonthPicker>", () => {
  test("picks a month, pages years and submits YYYY-MM", async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <BsMonthPicker lang="en" today={TODAY} name="month" onValueChange={onValueChange} />,
    )
    expect(screen.getByRole("heading").textContent).toBe("2082")
    expect(screen.getByRole("option", { name: "Baisakh 2082" }).hasAttribute("data-current")).toBe(
      true,
    )
    await userEvent.click(screen.getByRole("button", { name: "Next year" }))
    await userEvent.click(screen.getByRole("option", { name: "Shrawan 2083" }))
    expect(onValueChange).toHaveBeenLastCalledWith({ year: 2083, month: 4 })
    expect(container.querySelector<HTMLInputElement>('input[name="month"]')?.value).toBe("2083-04")
  })

  test("arrow keys move by option and by row; Enter picks", async () => {
    const onValueChange = vi.fn()
    render(<BsMonthPicker lang="en" today={TODAY} onValueChange={onValueChange} />)
    const current = screen.getByRole("option", { name: "Baisakh 2082" })
    act(() => current.focus())
    await userEvent.keyboard("{ArrowDown}{ArrowRight}{Enter}")
    expect(onValueChange).toHaveBeenLastCalledWith({ year: 2082, month: 5 })
  })

  test("min and max disable months", () => {
    render(<BsMonthPicker lang="en" today={TODAY} min={{ year: 2082, month: 3 }} />)
    expect(screen.getByRole("option", { name: "Jestha 2082" }).getAttribute("aria-disabled")).toBe(
      "true",
    )
    expect(
      screen.getByRole("button", { name: "Previous year" }).getAttribute("aria-disabled"),
    ).toBe("true")
  })
})

describe("<BsYearPicker>", () => {
  test("pages of twelve", async () => {
    const onValueChange = vi.fn()
    render(<BsYearPicker lang="en" today={TODAY} onValueChange={onValueChange} />)
    // Data ends at 2083, so the last page is 2072–2083 rather than a half-empty one.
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

describe("<FiscalYearPicker>", () => {
  test("marks the current fiscal year and names each one in full", async () => {
    const onValueChange = vi.fn()
    render(<FiscalYearPicker lang="en" today={TODAY} onValueChange={onValueChange} />)
    const current = screen.getByRole("option", { name: "FY 2081/2082" })
    expect(current.hasAttribute("data-current")).toBe(true)
    expect(current.textContent).toBe("2081/82")
    await userEvent.click(current)
    expect(onValueChange).toHaveBeenLastCalledWith(2081)
  })
})

describe("dual and holiday calendar parts", () => {
  test("the heading knows the AD months, and events list the month's holidays", () => {
    const events = [
      { date: "2082-01-01", name: { ne: "नयाँ वर्ष", en: "New Year" }, type: "holiday" as const },
      { date: "2082-01-15", name: "Office party" },
      { date: "2082-02-01", name: "Next month" },
    ]
    const { container } = render(
      <BsCalendar lang="en" today={TODAY} defaultMonth="2082-01" events={events}>
        <BsCalendarHeading>{(state) => `${state.label} / ${state.adLabel}`}</BsCalendarHeading>
        <BsCalendarEvents />
      </BsCalendar>,
    )
    expect(screen.getByRole("heading").textContent).toBe("Baisakh 2082 / Apr – May 2025")
    const items = container.querySelectorAll('[data-slot="bs-calendar-event"]')
    expect([...items].map((item) => item.textContent)).toEqual(["1 New Year", "15 Office party"])
    expect(items[0]?.hasAttribute("data-holiday")).toBe(true)
  })
})

describe("<AmountInWords>", () => {
  test("Nepali by default from the provider", () => {
    render(<AmountInWords value={150000} />)
    expect(screen.getByText("एक लाख पचास हजार रुपैयाँ मात्र")).toBeTruthy()
  })
})

describe("<NepaliIdInput>", () => {
  test("NID formats as typed and submits the cleaned value", async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <NepaliIdInput kind="nid" name="nid" onValueChange={onValueChange} />,
    )
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "१२३४५६७८९०")
    expect(field.value).toBe("123-456-789-0")
    expect(onValueChange).toHaveBeenLastCalledWith(
      "1234567890",
      expect.objectContaining({ valid: true }),
    )
    expect(container.querySelector<HTMLInputElement>('input[name="nid"]')?.value).toBe("1234567890")
  })

  test("a short PAN is invalid only after blur", async () => {
    render(<NepaliIdInput kind="pan" />)
    const field = screen.getByRole("textbox")
    await userEvent.type(field, "12345")
    expect(field.getAttribute("aria-invalid")).toBeNull()
    await userEvent.tab()
    expect(field.getAttribute("aria-invalid")).toBe("true")
  })
})
