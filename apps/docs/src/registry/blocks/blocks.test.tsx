import { NepaliUIProvider } from "@nepali-ui/react"
import { cleanup, render, screen, within } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, test, vi } from "vitest"
import { CheckoutForm } from "./checkout-form"
import { KycForm } from "./kyc-form"

afterEach(cleanup)

const items = [{ id: "tea", name: "Ilam tea", quantity: 2, price: 450 }]

describe("CheckoutForm", () => {
  test("an empty submit shows errors and doesn't call onSubmit", async () => {
    const onSubmit = vi.fn()
    render(
      <NepaliUIProvider lang="en">
        <CheckoutForm items={items} onSubmit={onSubmit} />
      </NepaliUIProvider>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Place order" }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByText("Enter a phone number")).toBeTruthy()
    expect(screen.getByText("Choose a delivery day and time")).toBeTruthy()
    expect(screen.getByText("Choose a payment method")).toBeTruthy()
  })

  test("a filled form submits, with the fee for outside the valley", async () => {
    const onSubmit = vi.fn()
    render(
      <NepaliUIProvider lang="en">
        <CheckoutForm items={items} onSubmit={onSubmit} />
      </NepaliUIProvider>,
    )
    await userEvent.type(screen.getByLabelText("Full name"), "Sita Sharma")
    await userEvent.type(screen.getByLabelText("Mobile number"), "9801234567")
    await userEvent.selectOptions(screen.getByLabelText("Province"), "4")
    await userEvent.selectOptions(screen.getByLabelText("District"), "kaski")
    // Municipalities come from @nepali-ui/data, loaded for the province once a district is chosen.
    const municipality = await screen.findByRole("option", { name: "Pokhara Metropolitan City" })
    await userEvent.selectOptions(
      screen.getByLabelText("Municipality / Rural municipality"),
      municipality,
    )
    const ward = screen.getByLabelText("Ward no.") as HTMLSelectElement
    expect(ward.options).toHaveLength(34) // "Select…" and Pokhara's 33 wards
    await userEvent.selectOptions(ward, "8")
    const days = within(screen.getByRole("listbox", { name: "Delivery day" }))
    const firstOpenDay = days
      .getAllByRole("option")
      .find((day) => !day.hasAttribute("aria-disabled"))
    await userEvent.click(firstOpenDay as HTMLElement)
    await userEvent.click(screen.getByRole("option", { name: "Evening 3–6" }))
    await userEvent.click(screen.getByText("Cash on delivery"))
    await userEvent.click(screen.getByRole("button", { name: "Place order" }))
    expect(onSubmit).toHaveBeenCalledTimes(1)
    expect(onSubmit.mock.calls[0]?.[0]).toMatchObject({
      name: "Sita Sharma",
      phone: "+9779801234567",
      payment: "cod",
      total: 900 + 200,
      delivery: { slot: "evening" },
      addresses: {
        sameAsShipping: true,
        billing: { districtId: "kaski", municipality: "kaski-pokhara", ward: 8 },
      },
    })
  })
})

describe("KycForm", () => {
  test("an empty submit flags required fields", async () => {
    const onSubmit = vi.fn()
    render(
      <NepaliUIProvider lang="en">
        <KycForm onSubmit={onSubmit} />
      </NepaliUIProvider>,
    )
    await userEvent.click(screen.getByRole("button", { name: "Submit" }))
    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getAllByText("Fill this in").length).toBeGreaterThan(3)
    expect(screen.getByText("Enter the Citizenship number")).toBeTruthy()
    expect(screen.queryByText("Enter the PAN")).toBeNull() // PAN is optional
  })

  test("the Nepali name field takes romanized typing", async () => {
    render(
      <NepaliUIProvider lang="en">
        <KycForm onSubmit={vi.fn()} />
      </NepaliUIProvider>,
    )
    const field = screen.getByLabelText("Full name (Nepali)") as HTMLInputElement
    await userEvent.type(field, "sitaa sharmaa")
    expect(field.value).toBe("सिता शर्मा")
  })
})
