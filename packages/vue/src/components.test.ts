import type { LocalLevel } from "@nepali-ui/data"
import userEvent from "@testing-library/user-event"
import { cleanup, fireEvent, render, screen } from "@testing-library/vue"
import { afterEach, describe, expect, test, vi } from "vitest"
import { defineComponent, h, nextTick, ref } from "vue"
import {
  AddressFields,
  AddressMunicipality,
  AddressWard,
  AmountInWords,
  BsMonthPicker,
  BsYearPicker,
  DeliverySlotPicker,
  FiscalYearPicker,
  NationalIdInput,
  NepaliDateInput,
  NepaliDatePicker,
  NepaliDateRangePicker,
  NepaliIdInput,
  NepaliTextarea,
  NepaliTextInput,
  NPRAmount,
  NPRCurrencyInput,
  NPRCurrencyInputField,
  NPRCurrencyInputHidden,
  NPRCurrencyInputWords,
  PaymentMethodSelect,
  PeriodPickerGrid,
  PeriodPickerHeading,
  PeriodPickerNext,
  ShippingBillingAddress,
} from "./index"

afterEach(cleanup)

// Fri 25 April 2025 is 12 Baisakh 2082; Sat 26 April is a Saturday.
const TODAY = new Date(2025, 3, 25)

const iso = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`

const hidden = (container: Element, name: string) =>
  container.querySelector<HTMLInputElement>(`input[name="${name}"]`)?.value

describe("BsYearPicker (Vue)", () => {
  test("pages of twelve", async () => {
    const onValueChange = vi.fn()
    const { container } = render(BsYearPicker, {
      props: { lang: "en", today: TODAY, name: "year", "onValue-change": onValueChange },
    })
    expect(screen.getAllByRole("option")).toHaveLength(12)
    expect(screen.getByRole("heading").textContent).toBe("2072 – 2083")
    expect(screen.getByRole("button", { name: "Later years" }).getAttribute("aria-disabled")).toBe(
      "true",
    )
    expect(screen.getByRole("option", { name: "2082" }).hasAttribute("data-current")).toBe(true)
    await userEvent.click(screen.getByRole("option", { name: "2080" }))
    expect(onValueChange).toHaveBeenLastCalledWith(2080)
    expect(hidden(container, "year")).toBe("2080")
    await userEvent.click(screen.getByRole("button", { name: "Earlier years" }))
    expect(screen.getByRole("heading").textContent).toBe("2060 – 2071")
    expect(container.querySelector('[data-slot="bs-year-picker"]')).toBeTruthy()
  })
})

describe("period picker parts (Vue)", () => {
  test("a custom layout of the heading and grid", async () => {
    const onValueChange = vi.fn()
    render(
      defineComponent(
        () => () =>
          h(BsMonthPicker, { lang: "en", today: TODAY, onValueChange }, () => [
            h(PeriodPickerHeading, null, {
              default: ({ state }: { state: { label: string } }) => `Year ${state.label}`,
            }),
            h(PeriodPickerNext),
            h(PeriodPickerGrid, { columns: 4 }),
          ]),
      ),
    )
    expect(screen.getByRole("heading").textContent).toBe("Year 2082")
    expect(screen.queryByRole("button", { name: "Previous year" })).toBeNull()
    await userEvent.click(screen.getByRole("button", { name: "Next year" }))
    expect(screen.getByRole("heading").textContent).toBe("Year 2083")
    await userEvent.click(screen.getByRole("option", { name: "Baisakh 2083" }))
    expect(onValueChange).toHaveBeenLastCalledWith({ year: 2083, month: 1 })
  })
})

describe("FiscalYearPicker (Vue)", () => {
  test("marks the current fiscal year and names each one in full", async () => {
    const onValueChange = vi.fn()
    render(FiscalYearPicker, {
      props: { lang: "en", today: TODAY, "onValue-change": onValueChange },
    })
    const current = screen.getByRole("option", { name: "FY 2081/2082" })
    expect(current.hasAttribute("data-current")).toBe(true)
    expect(current.textContent).toBe("2081/82")
    await userEvent.click(current)
    expect(onValueChange).toHaveBeenLastCalledWith(2081)
  })
})

describe("NepaliDatePicker (Vue)", () => {
  test("opens, picks a day, closes and submits AD ISO", async () => {
    const { container } = render(NepaliDatePicker, {
      props: { lang: "en", name: "date", today: TODAY, defaultValue: TODAY },
    })
    const trigger = screen.getByRole("button", { name: "12 Baisakh 2082" })
    expect(trigger.hasAttribute("data-nepali-date-picker-trigger")).toBe(true)
    await userEvent.click(trigger)
    await userEvent.click(await screen.findByRole("gridcell", { name: /20 Baisakh 2082/ }))
    expect(trigger.textContent).toBe("20 Baisakh 2082")
    expect(hidden(container, "date")).toBe("2025-05-03")
    expect(trigger.getAttribute("aria-expanded")).toBe("false")
  })
})

describe("NepaliDateRangePicker (Vue)", () => {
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
    await userEvent.click(await screen.findByRole("button", { name: "This month" }))
    expect(hidden(container, "from")).toBe("2025-04-14")
    expect(hidden(container, "to")).toBe("2025-05-14")
    expect(screen.getByRole("button", { name: /1 Bai 2082 – 31 Bai 2082/ })).toBeTruthy()
  })

  test("two presses on the calendar pick a range", async () => {
    const onValueChange = vi.fn()
    render(NepaliDateRangePicker, {
      props: { lang: "en", today: TODAY, presets: false, "onValue-change": onValueChange },
    })
    await userEvent.click(screen.getByRole("button", { name: "Pick a date range" }))
    await userEvent.click(await screen.findByRole("gridcell", { name: /10 Baisakh 2082/ }))
    await userEvent.click(screen.getByRole("gridcell", { name: /12 Baisakh 2082/ }))
    const range = onValueChange.mock.lastCall?.[0] as { from: Date; to: Date }
    expect(iso(range.from)).toBe("2025-04-23")
    expect(iso(range.to)).toBe("2025-04-25")
  })
})

describe("NepaliDateInput (Vue)", () => {
  test("groups digits, parses a BS day and submits AD", async () => {
    const onValueChange = vi.fn()
    const { container } = render(NepaliDateInput, {
      props: { name: "dob", digits: "en", "onValue-change": onValueChange },
    })
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "20820112")
    expect(field.value).toBe("2082-01-12")
    expect(iso(onValueChange.mock.lastCall?.[0] as Date)).toBe("2025-04-25")
    expect(hidden(container, "dob")).toBe("2025-04-25")
  })

  test("Nepali digits, and an impossible day is invalid", async () => {
    const onInvalidChange = vi.fn()
    render(NepaliDateInput, { props: { digits: "ne", "onInvalid-change": onInvalidChange } })
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "२०८२०१४०")
    expect(field.value).toBe("२०८२-०१-४०")
    expect(field.getAttribute("aria-invalid")).toBe("true")
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
  })

  test("out of range is invalid", async () => {
    const onValueChange = vi.fn()
    render(NepaliDateInput, {
      props: { digits: "en", max: new Date(2025, 0, 1), "onValue-change": onValueChange },
    })
    const field = screen.getByRole("textbox")
    await userEvent.type(field, "20820112")
    expect(onValueChange).not.toHaveBeenCalled()
    expect(field.getAttribute("aria-invalid")).toBe("true")
  })
})

describe("NPRCurrencyInput (Vue)", () => {
  test("groups in lakhs, reports a number and writes it in words", async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      defineComponent(
        () => () =>
          h(NPRCurrencyInput, { name: "amount", digits: "en", lang: "en", onValueChange }, () => [
            h(NPRCurrencyInputField),
            h(NPRCurrencyInputWords),
            h(NPRCurrencyInputHidden),
          ]),
      ),
    )
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "150000.5")
    expect(field.value).toBe("1,50,000.5")
    expect(onValueChange).toHaveBeenLastCalledWith(150000.5)
    expect(container.querySelector('[data-slot="npr-currency-input-words"]')?.textContent).toBe(
      "One Lakh Fifty Thousand Rupees and Fifty Paisa Only",
    )
    expect(hidden(container, "amount")).toBe("150000.5")
  })

  test("keeps the caret after the same digit when commas move", async () => {
    render(NPRCurrencyInput, { props: { digits: "en", defaultValue: 10000 } })
    const field = screen.getByRole("textbox") as HTMLInputElement
    expect(field.value).toBe("10,000")
    field.focus()
    field.setSelectionRange(1, 1)
    await userEvent.keyboard("5")
    expect(field.value).toBe("1,50,000")
    await nextTick()
    expect(field.selectionStart).toBe(3)
  })

  test("max marks it invalid", () => {
    const { container } = render(NPRCurrencyInput, { props: { defaultValue: 5000, max: 1000 } })
    const root = container.querySelector('[data-slot="npr-currency-input"]')
    expect(root?.hasAttribute("data-invalid")).toBe(true)
    expect(root?.querySelector('[data-slot="npr-currency-input-symbol"]')?.textContent).toBe("रु")
  })
})

describe("NPRAmount and AmountInWords (Vue)", () => {
  test("Nepali by default from the provider", () => {
    render(AmountInWords, { props: { value: 150000 } })
    expect(screen.getByText("एक लाख पचास हजार रुपैयाँ मात्र")).toBeTruthy()
  })

  test("formats rupees in lakhs", () => {
    const { container } = render(NPRAmount, { props: { value: 150000 } })
    expect(container.querySelector('[data-slot="npr-amount"]')?.textContent).toBe("रु १,५०,०००")
  })
})

describe("NepaliIdInput (Vue)", () => {
  test("NID formats as typed and submits the cleaned value", async () => {
    const onValueChange = vi.fn()
    const { container } = render(NepaliIdInput, {
      props: { kind: "nid", name: "nid", "onValue-change": onValueChange },
    })
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "१२३४५६७८९०")
    expect(field.value).toBe("123-456-789-0")
    expect(onValueChange).toHaveBeenLastCalledWith(
      "1234567890",
      expect.objectContaining({ valid: true }),
    )
    expect(hidden(container, "nid")).toBe("1234567890")
    expect(field.getAttribute("data-nepali-id-input")).toBe("nid")
  })

  test("a short PAN is invalid only after blur", async () => {
    render(NepaliIdInput, { props: { kind: "pan" } })
    const field = screen.getByRole("textbox")
    await userEvent.type(field, "12345")
    expect(field.getAttribute("aria-invalid")).toBeNull()
    await userEvent.tab()
    expect(field.getAttribute("aria-invalid")).toBe("true")
  })

  test("letters typed into a PAN are dropped", async () => {
    render(NepaliIdInput, { props: { kind: "pan" } })
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "12a3")
    expect(field.value).toBe("123")
  })

  test("aliases set the kind and pass v-model through", async () => {
    const value = ref("")
    render(
      defineComponent(
        () => () =>
          h(NationalIdInput, {
            value: value.value,
            "onUpdate:value": (next: string) => {
              value.value = next
            },
          }),
      ),
    )
    const field = screen.getByRole("textbox") as HTMLInputElement
    expect(field.getAttribute("placeholder")).toBe("123-456-789-0")
    await userEvent.type(field, "1234")
    expect(value.value).toBe("1234")
    expect(field.value).toBe("123-4")
  })
})

describe("NepaliTextInput (Vue)", () => {
  test("romanized typing becomes Devanagari, word by word", async () => {
    const onValueChange = vi.fn()
    render(NepaliTextInput, { attrs: { "aria-label": "Name", onValueChange } })
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "mero naam raam ho.")
    expect(field.value).toBe("मेरो नाम राम हो।")
    expect(onValueChange).toHaveBeenLastCalledWith("मेरो नाम राम हो।")
  })

  test("backspace edits the romanized word, not the Devanagari", async () => {
    render(NepaliTextInput, { attrs: { "aria-label": "Word" } })
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "namaste")
    expect(field.value).toBe("नमस्ते")
    await userEvent.type(field, "{Backspace}")
    expect(field.value).toBe("नमस्त")
    await userEvent.type(field, "e")
    expect(field.value).toBe("नमस्ते")
  })

  test("Ctrl+Space switches romanized typing off", async () => {
    const onRomanChange = vi.fn()
    render(NepaliTextInput, { attrs: { "aria-label": "Mixed", onRomanChange } })
    const field = screen.getByRole("textbox") as HTMLInputElement
    expect(field.hasAttribute("data-roman")).toBe(true)
    await userEvent.type(field, "ghar ")
    await userEvent.keyboard("{Control>} {/Control}")
    expect(onRomanChange).toHaveBeenLastCalledWith(false)
    expect(field.hasAttribute("data-roman")).toBe(false)
    await userEvent.type(field, "home")
    expect(field.value).toBe("घर home")
  })

  test("textarea", async () => {
    render(NepaliTextarea, { props: { digits: "en" }, attrs: { "aria-label": "Note" } })
    const field = screen.getByRole("textbox") as HTMLTextAreaElement
    await userEvent.type(field, "kitaab 2")
    expect(field.value).toBe("किताब 2")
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

describe("AddressFields (Vue)", () => {
  test("cascades and clears lower levels", async () => {
    const onValueChange = vi.fn()
    render(AddressFields, { props: { lang: "en" }, attrs: { "onValue-change": onValueChange } })
    const province = screen.getByLabelText("Province") as HTMLSelectElement
    const district = screen.getByLabelText("District") as HTMLSelectElement
    expect(district.disabled).toBe(true)
    await userEvent.selectOptions(province, "3")
    expect(district.disabled).toBe(false)
    expect(district.options).toHaveLength(14) // "Select…" and Bagmati's 13 districts
    await userEvent.selectOptions(district, "kathmandu")
    await userEvent.type(screen.getByLabelText("Municipality / Rural municipality"), "Kathmandu")
    expect(onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ districtId: "kathmandu", municipality: "Kathmandu" }),
    )
    await userEvent.selectOptions(province, "4")
    expect(onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ provinceId: 4, districtId: null, municipality: "" }),
    )
  })

  test("filter limits provinces and names fields for forms", () => {
    const { container } = render(AddressFields, {
      props: { lang: "en", name: "shipping", filter: { provinces: [3] } },
    })
    const province = screen.getByLabelText("Province") as HTMLSelectElement
    expect(province.options).toHaveLength(2)
    expect(container.querySelector('select[name="shipping.provinceId"]')).toBeTruthy()
    expect(container.querySelector('input[name="shipping.landmark"]')).toBeTruthy()
  })

  test("local level data turns municipality and ward into selects", async () => {
    render(
      defineComponent(
        () => () =>
          h(
            AddressFields,
            {
              lang: "en",
              defaultValue: { provinceId: 3, districtId: "kathmandu" },
              localLevels: async (districtId: string) =>
                LEVELS.filter((level) => level.districtId === districtId),
            },
            () => [h(AddressMunicipality), h(AddressWard)],
          ),
      ),
    )
    const municipality = (await screen.findByRole("combobox", {
      name: "Municipality / Rural municipality",
    })) as HTMLSelectElement
    await screen.findByRole("option", { name: "Kathmandu Metropolitan City" })
    await userEvent.selectOptions(municipality, "kathmandu-metro")
    const ward = screen.getByRole("combobox", { name: "Ward no." }) as HTMLSelectElement
    expect(ward.options).toHaveLength(33)
  })
})

describe("ShippingBillingAddress (Vue)", () => {
  test("billing follows shipping until unchecked", async () => {
    const onValueChange = vi.fn()
    render(ShippingBillingAddress, {
      props: { lang: "en" },
      attrs: { "onValue-change": onValueChange },
    })
    expect(screen.getAllByLabelText("Province")).toHaveLength(1)
    await userEvent.selectOptions(screen.getByLabelText("Province"), "1")
    expect(onValueChange.mock.lastCall?.[0].billing.provinceId).toBe(1)
    await userEvent.click(screen.getByLabelText("Billing address is the same"))
    expect(screen.getAllByLabelText("Province")).toHaveLength(2)
    expect(onValueChange.mock.lastCall?.[0]).toMatchObject({
      sameAsShipping: false,
      billing: { provinceId: null },
    })
    await fireEvent.update(screen.getAllByLabelText("Province")[1] as HTMLSelectElement, "7")
    expect(onValueChange.mock.lastCall?.[0]).toMatchObject({
      shipping: { provinceId: 1 },
      billing: { provinceId: 7 },
    })
  })
})

describe("PaymentMethodSelect (Vue)", () => {
  test("cards for each method, submitting the id", async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      defineComponent(
        () => () =>
          h("form", [h(PaymentMethodSelect, { lang: "en", name: "payment", onValueChange })]),
      ),
    )
    expect(screen.getAllByRole("radio")).toHaveLength(6)
    await userEvent.click(screen.getByText("Khalti"))
    expect(onValueChange).toHaveBeenLastCalledWith("khalti")
    const form = container.querySelector("form") as HTMLFormElement
    expect(new FormData(form).get("payment")).toBe("khalti")
  })

  test("your own methods and icons", () => {
    render(PaymentMethodSelect, {
      props: {
        methods: [
          { id: "esewa", label: "eSewa", icon: () => h("img", { alt: "", src: "/esewa.svg" }) },
          { id: "cod", label: "COD", disabled: true },
        ],
      },
    })
    expect(screen.getAllByRole("radio")).toHaveLength(2)
    expect(document.querySelector('[data-slot="payment-method-icon"] img')).toBeTruthy()
    expect(screen.getByRole("radio", { name: "COD" }).hasAttribute("disabled")).toBe(true)
  })
})

describe("DeliverySlotPicker (Vue)", () => {
  test("labels days the Nepali way and skips Saturdays and holidays", async () => {
    const onValueChange = vi.fn()
    const { container } = render(DeliverySlotPicker, {
      props: {
        lang: "en",
        today: TODAY,
        days: 4,
        name: "delivery",
        events: [{ date: "2082-01-15", name: "Holiday", type: "holiday" }],
        "onValue-change": onValueChange,
      },
    })
    const options = screen.getAllByRole("option")
    expect(options[0]?.textContent).toBe("Today · 12 Baisakh")
    expect(options[1]?.textContent).toBe("Tomorrow · 13 Baisakh")
    expect(options[1]?.getAttribute("aria-disabled")).toBe("true") // Saturday
    expect(options[3]?.getAttribute("aria-disabled")).toBe("true") // 15 Baisakh, a holiday
    expect(screen.getByRole("option", { name: "Morning 9–12" }).getAttribute("aria-disabled")).toBe(
      "true",
    )

    await userEvent.click(options[2] as HTMLElement)
    await userEvent.click(screen.getByRole("option", { name: "Evening 3–6" }))
    const last = onValueChange.mock.lastCall?.[0] as { date: Date; slot: string }
    expect(last.slot).toBe("evening")
    expect(hidden(container, "delivery.date")).toBe("2025-04-27")
    expect(hidden(container, "delivery.slot")).toBe("evening")
  })
})
