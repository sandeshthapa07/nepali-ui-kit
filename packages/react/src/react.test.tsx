import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import * as React from "react"
import { afterEach, describe, expect, test, vi } from "vitest"
import {
  BsCalendar,
  BsCalendarDay,
  BsCalendarGrid,
  BsCalendarHeading,
  BsCalendarWeekdays,
  BsCalendarWeeks,
} from "./bs-calendar/bs-calendar"
import { bsCalendar } from "./bs-calendar/primitive"
import { NepaliDatePicker } from "./date-picker/date-picker"
import { PhoneInput } from "./phone-input/phone-input"
import { NepaliUIProvider } from "./provider"

afterEach(cleanup)

// Fri 25 April 2025 is 12 Baisakh 2082.
const TODAY = new Date(2025, 3, 25)

describe("bsCalendar primitive", () => {
  test("starts on the selected day's BS month and changes value", () => {
    const instance = bsCalendar({ id: "c", defaultValue: TODAY, today: TODAY })
    expect(instance.get().month).toBe("2082-01")
    instance.api.setValue(new Date(2025, 4, 1))
    expect(instance.get().value?.getTime()).toBe(new Date(2025, 4, 1).getTime())
  })

  test("pages across BS years", () => {
    const instance = bsCalendar({ id: "c", defaultMonth: "2082-01", today: TODAY })
    instance.api.previous()
    expect(instance.get().month).toBe("2081-12")
    instance.api.next()
    instance.api.next()
    expect(instance.get().month).toBe("2082-02")
  })

  test("min stops paging back", () => {
    const instance = bsCalendar({ id: "c", defaultMonth: "2082-01", today: TODAY, min: TODAY })
    expect(instance.api.previous()).toBe(false)
    expect(instance.get().month).toBe("2082-01")
  })
})

describe("<BsCalendar>", () => {
  test("renders the BS month with the selected day", () => {
    render(<BsCalendar lang="en" defaultValue={TODAY} today={TODAY} />)
    expect(screen.getByRole("heading").textContent).toBe("Baisakh 2082")
    const selected = screen.getByRole("gridcell", { selected: true })
    expect(selected.textContent).toBe("12")
    expect(selected.getAttribute("data-value")).toBe("2025-04-25")
    expect(selected.hasAttribute("data-today")).toBe(true)
  })

  test("Nepali names and digits by default, from the provider", () => {
    render(
      <NepaliUIProvider lang="ne">
        <BsCalendar defaultValue={TODAY} today={TODAY} />
      </NepaliUIProvider>,
    )
    expect(screen.getByRole("heading").textContent).toBe("बैशाख २०८२")
    expect(screen.getByRole("gridcell", { selected: true }).textContent).toBe("१२")
  })

  test("pressing a day reports a plain Date", async () => {
    const onValueChange = vi.fn()
    render(
      <BsCalendar lang="en" today={TODAY} defaultMonth="2082-01" onValueChange={onValueChange} />,
    )
    await userEvent.click(screen.getByRole("gridcell", { name: /15 Baisakh 2082/ }))
    expect(onValueChange).toHaveBeenCalledTimes(1)
    const [value, details] = onValueChange.mock.calls[0] as [Date, { reason: string }]
    expect(value.getTime()).toBe(new Date(2025, 3, 28).getTime())
    expect(details.reason).toBe("item-press")
  })

  test("arrow keys move focus and PageDown turns the month", async () => {
    render(<BsCalendar lang="en" defaultValue={TODAY} today={TODAY} />)
    const selected = screen.getByRole("gridcell", { selected: true })
    act(() => selected.focus())
    await userEvent.keyboard("{ArrowRight}")
    expect(document.activeElement?.getAttribute("data-value")).toBe("2025-04-26")
    await userEvent.keyboard("{PageDown}")
    expect(screen.getByRole("heading").textContent).toBe("Jestha 2082")
  })

  test("days outside min and max are disabled", () => {
    render(<BsCalendar lang="en" today={TODAY} defaultMonth="2082-01" min={TODAY} />)
    const before = screen.getByRole("gridcell", { name: /11 Baisakh 2082/ })
    expect(before.getAttribute("aria-disabled")).toBe("true")
  })

  test("parts can be laid out and rendered by the caller", () => {
    render(
      <BsCalendar lang="en" defaultValue={TODAY} today={TODAY}>
        <BsCalendarHeading />
        <BsCalendarGrid>
          <BsCalendarWeekdays />
          <BsCalendarWeeks>
            {(cell) => (
              <BsCalendarDay
                value={cell.key}
                className={(day) => (day.holiday ? "red" : undefined)}
              >
                {(day) => `${day.label}/${day.adLabel}`}
              </BsCalendarDay>
            )}
          </BsCalendarWeeks>
        </BsCalendarGrid>
      </BsCalendar>,
    )
    expect(screen.getByRole("gridcell", { selected: true }).textContent).toBe("12/25")
    expect(screen.queryByRole("button", { name: "Previous month" })).toBeNull()
  })
})

describe("<NepaliDatePicker>", () => {
  test("opens, picks a day, closes and submits AD ISO", async () => {
    const { container } = render(
      <form>
        <NepaliDatePicker lang="en" name="date" today={TODAY} defaultValue={TODAY} />
      </form>,
    )
    const trigger = screen.getByRole("button", { name: "12 Baisakh 2082" })
    await userEvent.click(trigger)
    await userEvent.click(await screen.findByRole("gridcell", { name: /20 Baisakh 2082/ }))
    expect(trigger.textContent).toBe("20 Baisakh 2082")
    const hidden = container.querySelector<HTMLInputElement>('input[name="date"]')
    expect(hidden?.value).toBe("2025-05-03")
  })
})

function Controlled() {
  const [value, setValue] = React.useState("")
  return <PhoneInput value={value} onValueChange={(next) => setValue(next.replace(/\s/g, ""))} />
}

describe("<PhoneInput>", () => {
  test("finds the operator and submits +977", async () => {
    const onStatusChange = vi.fn()
    const { container } = render(
      <PhoneInput lang="en" name="phone" onStatusChange={onStatusChange} />,
    )
    const field = screen.getByRole("textbox")
    await userEvent.type(field, "9801234567")
    expect(screen.getByText("Ncell")).toBeTruthy()
    const hidden = container.querySelector<HTMLInputElement>('input[name="phone"]')
    expect(hidden?.value).toBe("+9779801234567")
    expect(onStatusChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ valid: true, operator: "ncell" }),
    )
  })

  test("Nepali digits work and a landline is invalid when only mobiles are allowed", () => {
    const { container } = render(<PhoneInput defaultValue="०१४१२३४५६" allow={["mobile"]} />)
    const root = container.querySelector('[data-slot="phone-input"]')
    expect(root?.hasAttribute("data-invalid")).toBe(true)
    expect(screen.getByRole("textbox").getAttribute("aria-invalid")).toBe("true")
  })

  test("controlled value", () => {
    render(<Controlled />)
    const field = screen.getByRole("textbox") as HTMLInputElement
    fireEvent.input(field, { target: { value: "984 123" } })
    expect(field.value).toBe("984123")
  })
})
