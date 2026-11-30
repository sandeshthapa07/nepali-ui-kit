import type { LocalLevel } from "@nepali-ui/data"
import { loadLocalLevels } from "@nepali-ui/data"
import { bsCalendar } from "@nepali-ui/primitives"
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, test, vi } from "vitest"
import { AddressFields, AddressMunicipality, AddressWard } from "./address/address-fields"
import { ShippingBillingAddress } from "./address/shipping-billing"
import { BsCalendar } from "./bs-calendar/bs-calendar"
import {
  NPRCurrencyInput,
  NPRCurrencyInputField,
  NPRCurrencyInputHidden,
  NPRCurrencyInputWords,
} from "./currency-input/currency-input"
import { NepaliDateInput } from "./date-input/date-input"
import { NepaliDateRangePicker } from "./date-range-picker/date-range-picker"

afterEach(cleanup)

// Fri 25 April 2025 is 12 Baisakh 2082.
const TODAY = new Date(2025, 3, 25)
const iso = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`

describe("range calendar", () => {
  test("two presses pick a range, in either order", async () => {
    const onRangeChange = vi.fn()
    render(
      <BsCalendar
        mode="range"
        lang="en"
        today={TODAY}
        defaultMonth="2082-01"
        onRangeChange={onRangeChange}
      />,
    )
    await userEvent.click(screen.getByRole("gridcell", { name: /15 Baisakh 2082/ }))
    expect(onRangeChange).not.toHaveBeenCalled()
    await userEvent.click(screen.getByRole("gridcell", { name: /10 Baisakh 2082/ }))
    const [range] = onRangeChange.mock.calls[0] as [{ from: Date; to: Date }]
    expect([iso(range.from), iso(range.to)]).toEqual(["2025-04-23", "2025-04-28"])
    const middle = screen.getByRole("gridcell", { name: /12 Baisakh 2082/ })
    expect(middle.hasAttribute("data-range-middle")).toBe(true)
    expect(
      screen.getByRole("gridcell", { name: /10 Baisakh 2082/ }).hasAttribute("data-range-start"),
    ).toBe(true)
  })

  test("maxDays blocks days too far from the first end", () => {
    const instance = bsCalendar({
      id: "c",
      mode: "range",
      maxDays: 3,
      today: TODAY,
      defaultMonth: "2082-01",
    })
    instance.api.internal.press("2025-04-20")
    expect(instance.get().anchor).toBe("2025-04-20")
    instance.api.internal.press("2025-04-25")
    expect(instance.get().range).toBeNull()
    instance.api.internal.press("2025-04-22")
    const range = instance.get().range
    expect(range ? iso(range.to) : null).toBe("2025-04-22")
  })

  test("Escape cancels a half-picked range", async () => {
    render(<BsCalendar mode="range" lang="en" today={TODAY} defaultMonth="2082-01" />)
    const day = screen.getByRole("gridcell", { name: /15 Baisakh 2082/ })
    await userEvent.click(day)
    expect(day.closest('[data-slot="bs-calendar"]')?.hasAttribute("data-picking")).toBe(true)
    await userEvent.keyboard("{Escape}")
    expect(day.closest('[data-slot="bs-calendar"]')?.hasAttribute("data-picking")).toBe(false)
  })
})

describe("<NepaliDateRangePicker>", () => {
  test("a preset picks a BS month and submits AD ends", async () => {
    const { container } = render(
      <NepaliDateRangePicker
        lang="en"
        today={TODAY}
        startName="from"
        endName="to"
        presets={["this-month"]}
      />,
    )
    await userEvent.click(screen.getByRole("button", { name: "Pick a date range" }))
    await userEvent.click(await screen.findByRole("button", { name: "This month" }))
    expect(container.querySelector<HTMLInputElement>('input[name="from"]')?.value).toBe(
      "2025-04-14",
    )
    expect(container.querySelector<HTMLInputElement>('input[name="to"]')?.value).toBe("2025-05-14")
    expect(screen.getByRole("button", { name: /1 Bai 2082 – 31 Bai 2082/ })).toBeTruthy()
  })
})

describe("<NepaliDateInput>", () => {
  test("groups digits, parses a BS day and submits AD", async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <NepaliDateInput name="dob" digits="en" onValueChange={onValueChange} />,
    )
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "20820112")
    expect(field.value).toBe("2082-01-12")
    expect(iso(onValueChange.mock.lastCall?.[0] as Date)).toBe("2025-04-25")
    expect(container.querySelector<HTMLInputElement>('input[name="dob"]')?.value).toBe("2025-04-25")
  })

  test("Nepali digits, and an impossible day is invalid", async () => {
    const onInvalidChange = vi.fn()
    render(<NepaliDateInput digits="ne" onInvalidChange={onInvalidChange} />)
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "२०८२०१४०")
    expect(field.value).toBe("२०८२-०१-४०")
    expect(field.getAttribute("aria-invalid")).toBe("true")
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
  })

  test("out of range is invalid", async () => {
    const onValueChange = vi.fn()
    render(<NepaliDateInput digits="en" max={new Date(2025, 0, 1)} onValueChange={onValueChange} />)
    const field = screen.getByRole("textbox")
    await userEvent.type(field, "20820112")
    expect(onValueChange).not.toHaveBeenCalled()
    expect(field.getAttribute("aria-invalid")).toBe("true")
  })
})

describe("<NPRCurrencyInput>", () => {
  test("groups in lakhs, reports a number and writes it in words", async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <NPRCurrencyInput name="amount" digits="en" lang="en" onValueChange={onValueChange}>
        <NPRCurrencyInputField />
        <NPRCurrencyInputWords />
        <NPRCurrencyInputHidden />
      </NPRCurrencyInput>,
    )
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "150000.5")
    expect(field.value).toBe("1,50,000.5")
    expect(onValueChange).toHaveBeenLastCalledWith(150000.5)
    expect(container.querySelector('[data-slot="npr-currency-input-words"]')?.textContent).toBe(
      "One Lakh Fifty Thousand Rupees and Fifty Paisa Only",
    )
    expect(container.querySelector<HTMLInputElement>('input[name="amount"]')?.value).toBe(
      "150000.5",
    )
  })

  test("max marks it invalid", () => {
    const { container } = render(<NPRCurrencyInput defaultValue={5000} max={1000} />)
    expect(
      container.querySelector('[data-slot="npr-currency-input"]')?.hasAttribute("data-invalid"),
    ).toBe(true)
  })
})

const LEVELS: LocalLevel[] = [
  {
    id: "kathmandu-metro",
    districtId: "kathmandu",
    type: "metropolitan",
    name: { ne: "काठमाडौं महानगरपालिका", en: "Kathmandu Metropolitan City" },
    wards: 32,
  },
]

describe("<AddressFields>", () => {
  test("cascades and clears lower levels", async () => {
    const onValueChange = vi.fn()
    render(<AddressFields lang="en" onValueChange={onValueChange} />)
    const province = screen.getByLabelText("Province") as HTMLSelectElement
    const district = screen.getByLabelText("District") as HTMLSelectElement
    expect(district.disabled).toBe(true)
    await userEvent.selectOptions(province, "3")
    expect(district.disabled).toBe(false)
    expect(district.options).toHaveLength(14) // "Select…" and Bagmati's 13 districts
    await userEvent.selectOptions(district, "kathmandu")
    await userEvent.type(screen.getByLabelText("Municipality / Rural municipality"), "Kathmandu")
    await userEvent.selectOptions(province, "4")
    expect(onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ provinceId: 4, districtId: null, municipality: "" }),
    )
  })

  test("filter limits provinces and names fields for forms", () => {
    const { container } = render(
      <AddressFields lang="en" name="shipping" filter={{ provinces: [3] }} />,
    )
    const province = screen.getByLabelText("Province") as HTMLSelectElement
    expect(province.options).toHaveLength(2)
    expect(container.querySelector('select[name="shipping.provinceId"]')).toBeTruthy()
    expect(container.querySelector('input[name="shipping.landmark"]')).toBeTruthy()
  })

  test("local level data turns municipality and ward into selects", async () => {
    render(
      <AddressFields
        lang="en"
        defaultValue={{ provinceId: 3, districtId: "kathmandu" }}
        localLevels={async (districtId) =>
          LEVELS.filter((level) => level.districtId === districtId)
        }
      >
        <AddressMunicipality />
        <AddressWard />
      </AddressFields>,
    )
    const municipality = (await screen.findByRole("combobox", {
      name: "Municipality / Rural municipality",
    })) as HTMLSelectElement
    await act(async () => {})
    await userEvent.selectOptions(municipality, "kathmandu-metro")
    const ward = screen.getByRole("combobox", { name: "Ward no." }) as HTMLSelectElement
    expect(ward.options).toHaveLength(33)
  })
})

describe("<AddressFields> with the bundled local levels", () => {
  test("Kathmandu's 11 local levels and the metropolitan city's 32 wards", async () => {
    render(
      <AddressFields
        lang="en"
        defaultValue={{ provinceId: 3, districtId: "kathmandu" }}
        localLevels={loadLocalLevels}
      >
        <AddressMunicipality />
        <AddressWard />
      </AddressFields>,
    )
    await screen.findByRole("option", { name: "Kathmandu Metropolitan City" })
    const municipality = screen.getByRole("combobox", {
      name: "Municipality / Rural municipality",
    }) as HTMLSelectElement
    expect(municipality.options).toHaveLength(12)
    await userEvent.selectOptions(municipality, "kathmandu-kathmandu")
    expect(
      (screen.getByRole("combobox", { name: "Ward no." }) as HTMLSelectElement).options,
    ).toHaveLength(33)
  })
})

describe("<ShippingBillingAddress>", () => {
  test("billing follows shipping until unchecked", async () => {
    const onValueChange = vi.fn()
    render(<ShippingBillingAddress lang="en" onValueChange={onValueChange} />)
    expect(screen.getAllByLabelText("Province")).toHaveLength(1)
    await userEvent.selectOptions(screen.getByLabelText("Province"), "1")
    expect(onValueChange.mock.lastCall?.[0].billing.provinceId).toBe(1)
    await userEvent.click(screen.getByLabelText("Billing address is the same"))
    expect(screen.getAllByLabelText("Province")).toHaveLength(2)
    expect(onValueChange.mock.lastCall?.[0]).toMatchObject({
      sameAsShipping: false,
      billing: { provinceId: null },
    })
    fireEvent.change(screen.getAllByLabelText("Province")[1] as HTMLSelectElement, {
      target: { value: "7" },
    })
    expect(onValueChange.mock.lastCall?.[0]).toMatchObject({
      shipping: { provinceId: 1 },
      billing: { provinceId: 7 },
    })
  })
})
