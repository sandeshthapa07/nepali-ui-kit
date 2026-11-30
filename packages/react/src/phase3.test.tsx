import { cleanup, render, screen } from "@testing-library/react"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, test, vi } from "vitest"
import { DeliverySlotPicker } from "./checkout/delivery-slot"
import { PaymentMethodSelect } from "./checkout/payment-method"
import { NepaliTextarea, NepaliTextInput } from "./text-input/text-input"

afterEach(cleanup)

describe("<NepaliTextInput>", () => {
  test("romanized typing becomes Devanagari, word by word", async () => {
    const onValueChange = vi.fn()
    render(<NepaliTextInput aria-label="Name" onValueChange={onValueChange} />)
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "mero naam raam ho.")
    expect(field.value).toBe("मेरो नाम राम हो।")
    expect(onValueChange).toHaveBeenLastCalledWith("मेरो नाम राम हो।")
  })

  test("backspace edits the romanized word, not the Devanagari", async () => {
    render(<NepaliTextInput aria-label="Word" />)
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
    render(<NepaliTextInput aria-label="Mixed" onRomanChange={onRomanChange} />)
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "ghar ")
    await userEvent.keyboard("{Control>} {/Control}")
    expect(onRomanChange).toHaveBeenLastCalledWith(false)
    expect(field.hasAttribute("data-roman")).toBe(false)
    await userEvent.type(field, "home")
    expect(field.value).toBe("घर home")
  })

  test("textarea", async () => {
    render(<NepaliTextarea aria-label="Note" digits="en" />)
    const field = screen.getByRole("textbox") as HTMLTextAreaElement
    await userEvent.type(field, "kitaab 2")
    expect(field.value).toBe("किताब 2")
  })
})

describe("<PaymentMethodSelect>", () => {
  test("cards for each method, submitting the id", async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <form>
        <PaymentMethodSelect lang="en" name="payment" onValueChange={onValueChange} />
      </form>,
    )
    expect(screen.getAllByRole("radio")).toHaveLength(6)
    await userEvent.click(screen.getByText("Khalti"))
    expect(onValueChange).toHaveBeenLastCalledWith("khalti")
    const form = container.querySelector("form") as HTMLFormElement
    expect(new FormData(form).get("payment")).toBe("khalti")
  })

  test("your own methods and icons", () => {
    render(
      <PaymentMethodSelect
        methods={[
          { id: "esewa", label: "eSewa", icon: <img alt="" src="/esewa.svg" /> },
          { id: "cod", label: "COD", disabled: true },
        ]}
      />,
    )
    expect(screen.getAllByRole("radio")).toHaveLength(2)
    expect(document.querySelector('[data-slot="payment-method-icon"] img')).toBeTruthy()
    expect(screen.getByRole("radio", { name: "COD" }).hasAttribute("disabled")).toBe(true)
  })
})

describe("<DeliverySlotPicker>", () => {
  // Fri 25 April 2025 is 12 Baisakh 2082; Sat 26 April is a Saturday.
  const TODAY = new Date(2025, 3, 25)

  test("labels days the Nepali way and skips Saturdays and holidays", async () => {
    const onValueChange = vi.fn()
    const { container } = render(
      <DeliverySlotPicker
        lang="en"
        today={TODAY}
        days={4}
        name="delivery"
        events={[{ date: "2082-01-15", name: "Holiday", type: "holiday" }]}
        onValueChange={onValueChange}
      />,
    )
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
  })
})
