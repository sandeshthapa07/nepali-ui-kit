import type { LocalLevel } from "@nepali-ui/data"
import { cleanup, fireEvent, render, screen } from "@testing-library/svelte"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, test, vi } from "vitest"
import { AddressFields, DeliverySlotPicker, ShippingBillingAddress } from "../lib/index.js"
import LocalLevelAddress from "./LocalLevelAddress.svelte"
import PaymentForm from "./PaymentForm.svelte"

afterEach(cleanup)

const LEVELS: LocalLevel[] = [
  {
    id: "kathmandu-metro",
    districtId: "kathmandu",
    type: "metropolitan",
    name: { ne: "काठमाडौं महानगरपालिका", en: "Kathmandu Metropolitan City" },
    wards: 32,
  },
]

describe("AddressFields (Svelte)", () => {
  test("cascades and clears lower levels", async () => {
    const onValueChange = vi.fn()
    render(AddressFields, { props: { lang: "en", onValueChange } })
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
    expect(district.value).toBe("")
    expect(
      (screen.getByLabelText("Municipality / Rural municipality") as HTMLInputElement).value,
    ).toBe("")
  })

  test("filter limits provinces and names fields for forms", () => {
    const { container } = render(AddressFields, {
      props: { lang: "en", name: "shipping", filter: { provinces: [3] } },
    })
    const province = screen.getByLabelText("Province") as HTMLSelectElement
    expect(province.options).toHaveLength(2)
    expect(container.querySelector('select[name="shipping.provinceId"]')).toBeTruthy()
    expect(container.querySelector('input[name="shipping.landmark"]')).toBeTruthy()
    expect(container.querySelector('[data-slot="address-fields"]')?.getAttribute("lang")).toBe("en")
  })

  test("local level data turns municipality and ward into selects", async () => {
    render(LocalLevelAddress, { props: { levels: LEVELS } })
    const municipality = (await screen.findByRole("combobox", {
      name: "Municipality / Rural municipality",
    })) as HTMLSelectElement
    await vi.waitFor(() => expect(municipality.disabled).toBe(false))
    await userEvent.selectOptions(municipality, "kathmandu-metro")
    const ward = screen.getByRole("combobox", { name: "Ward no." }) as HTMLSelectElement
    expect(ward.options).toHaveLength(33)
  })
})

describe("ShippingBillingAddress (Svelte)", () => {
  test("billing follows shipping until unchecked", async () => {
    const onValueChange = vi.fn()
    render(ShippingBillingAddress, { props: { lang: "en", onValueChange } })
    expect(screen.getAllByLabelText("Province")).toHaveLength(1)
    await userEvent.selectOptions(screen.getByLabelText("Province"), "1")
    expect(onValueChange.mock.lastCall?.[0].billing.provinceId).toBe(1)
    await userEvent.click(screen.getByLabelText("Billing address is the same"))
    expect(screen.getAllByLabelText("Province")).toHaveLength(2)
    expect(onValueChange.mock.lastCall?.[0]).toMatchObject({
      sameAsShipping: false,
      billing: { provinceId: null },
    })
    await fireEvent.change(screen.getAllByLabelText("Province")[1] as HTMLSelectElement, {
      target: { value: "7" },
    })
    expect(onValueChange.mock.lastCall?.[0]).toMatchObject({
      shipping: { provinceId: 1 },
      billing: { provinceId: 7 },
    })
  })
})

describe("PaymentMethodSelect (Svelte)", () => {
  test("cards for each method, submitting the id", async () => {
    const onValueChange = vi.fn()
    const { container } = render(PaymentForm, { props: { onValueChange } })
    expect(screen.getAllByRole("radio")).toHaveLength(6)
    await userEvent.click(screen.getByText("Khalti"))
    expect(onValueChange).toHaveBeenLastCalledWith("khalti")
    const form = container.querySelector("form") as HTMLFormElement
    expect(new FormData(form).get("payment")).toBe("khalti")
    expect(
      container.querySelector('[data-slot="payment-method"][data-method="khalti"]'),
    ).toBeTruthy()
  })

  test("your own methods and icons", () => {
    render(PaymentForm, { props: { icons: true } })
    expect(screen.getAllByRole("radio")).toHaveLength(2)
    expect(document.querySelector('[data-slot="payment-method-icon"] img')).toBeTruthy()
    expect(screen.getByRole("radio", { name: "COD" }).hasAttribute("disabled")).toBe(true)
  })
})

describe("DeliverySlotPicker (Svelte)", () => {
  // Fri 25 April 2025 is 12 Baisakh 2082; Sat 26 April is a Saturday.
  const TODAY = new Date(2025, 3, 25)

  test("labels days the Nepali way and skips Saturdays and holidays", async () => {
    const onValueChange = vi.fn()
    const { container } = render(DeliverySlotPicker, {
      props: {
        lang: "en",
        today: TODAY,
        days: 4,
        name: "delivery",
        events: [{ date: "2082-01-15", name: "Holiday", type: "holiday" }],
        onValueChange,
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
    expect(container.querySelector<HTMLInputElement>('input[name="delivery.date"]')?.value).toBe(
      "2025-04-27",
    )
    expect(container.querySelector<HTMLInputElement>('input[name="delivery.slot"]')?.value).toBe(
      "evening",
    )
    expect(options[2]?.getAttribute("aria-selected")).toBe("true")
  })
})
