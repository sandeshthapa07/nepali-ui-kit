import { describe, expect, test } from "vitest"
import { bsCalendar, periodGrid, phoneInput, phoneInputSettings, phoneStatus } from "./index"

// Fri 25 April 2025 is 12 Baisakh 2082.
const TODAY = new Date(2025, 3, 25)

describe("primitives without a framework", () => {
  test("bsCalendar picks a range", () => {
    const calendar = bsCalendar({ id: "c", mode: "range", today: TODAY, defaultMonth: "2082-01" })
    calendar.api.internal.press("2025-04-28")
    calendar.api.internal.press("2025-04-23")
    const range = calendar.get().range
    expect(range?.from.getDate()).toBe(23)
    expect(range?.to.getDate()).toBe(28)
  })

  test("periodGrid ignores disabled options", () => {
    const grid = periodGrid({
      id: "g",
      options: [
        { value: "a", label: "A" },
        { value: "b", label: "B", disabled: true },
      ],
    })
    expect(grid.api.setValue("b")).toBe(false)
    grid.api.setValue("a")
    expect(grid.get().value).toBe("a")
  })

  test("phoneInput status", () => {
    const phone = phoneInput({ id: "p", value: "9801234567", lang: "en" })
    expect(phone.get().value).toBe("9801234567")
    expect(phoneStatus(phoneInputSettings({ value: "9801234567", lang: "en" }))).toMatchObject({
      valid: true,
      operatorName: "Ncell",
    })
  })
})

describe("stable state", () => {
  test("the same label options give the same labels object", () => {
    // Svelte re-binds parts when state objects change identity; new label objects on every sync
    // made the calendar's roving focus loop forever.
    const calendar = bsCalendar({ id: "c", lang: "en", today: TODAY, labels: { next: "Next" } })
    const before = calendar.get().labels
    const again = bsCalendar({ id: "d", lang: "en", today: TODAY, labels: { next: "Next" } })
    expect(again.get().labels).toBe(before)
  })
})
