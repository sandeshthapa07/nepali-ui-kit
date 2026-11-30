import { cleanup, render, screen } from "@testing-library/svelte"
import userEvent from "@testing-library/user-event"
import { afterEach, describe, expect, test, vi } from "vitest"
import {
  AmountInWords,
  NepaliDateInput,
  NepaliIdInput,
  NepaliTextarea,
  NepaliTextInput,
  NPRAmount,
  NPRCurrencyInput,
} from "../lib/index.js"
import CurrencyFields from "./CurrencyFields.svelte"

afterEach(cleanup)

const iso = (date: Date) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`

describe("NepaliDateInput (Svelte)", () => {
  test("groups digits, parses a BS day and submits AD", async () => {
    const onValueChange = vi.fn()
    const { container } = render(NepaliDateInput, {
      props: { name: "dob", digits: "en", onValueChange },
    })
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "20820112")
    expect(field.value).toBe("2082-01-12")
    expect(iso(onValueChange.mock.lastCall?.[0] as Date)).toBe("2025-04-25")
    expect(container.querySelector<HTMLInputElement>('input[name="dob"]')?.value).toBe("2025-04-25")
    expect(field.hasAttribute("data-nepali-date-input")).toBe(true)
  })

  test("Nepali digits, and an impossible day is invalid", async () => {
    const onInvalidChange = vi.fn()
    render(NepaliDateInput, { props: { digits: "ne", onInvalidChange } })
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "२०८२०१४०")
    expect(field.value).toBe("२०८२-०१-४०")
    expect(field.getAttribute("aria-invalid")).toBe("true")
    expect(onInvalidChange).toHaveBeenLastCalledWith(true)
  })

  test("out of range is invalid", async () => {
    const onValueChange = vi.fn()
    render(NepaliDateInput, {
      props: { digits: "en", max: new Date(2025, 0, 1), onValueChange },
    })
    const field = screen.getByRole("textbox")
    await userEvent.type(field, "20820112")
    expect(onValueChange).not.toHaveBeenCalled()
    expect(field.getAttribute("aria-invalid")).toBe("true")
  })
})

describe("NPRCurrencyInput (Svelte)", () => {
  test("groups in lakhs, reports a number and writes it in words", async () => {
    const onValueChange = vi.fn()
    const { container } = render(CurrencyFields, { props: { onValueChange } })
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

  test("the caret stays after the same digit when grouping changes", async () => {
    render(NPRCurrencyInput, { props: { digits: "en", lang: "en", defaultValue: 10000 } })
    const field = screen.getByRole("textbox") as HTMLInputElement
    expect(field.value).toBe("10,000")
    // Type a digit after the leading 1: "1|0,000" → "1,00,000" with the caret after "1,0".
    await userEvent.type(field, "0", { initialSelectionStart: 1, initialSelectionEnd: 1 })
    expect(field.value).toBe("1,00,000")
    expect(field.selectionStart).toBe(3)
  })

  test("max marks it invalid", () => {
    const { container } = render(NPRCurrencyInput, { props: { defaultValue: 5000, max: 1000 } })
    const root = container.querySelector('[data-slot="npr-currency-input"]')
    expect(root?.hasAttribute("data-invalid")).toBe(true)
    expect(container.querySelector('[data-slot="npr-currency-input-symbol"]')?.textContent).toBe(
      "रु",
    )
  })
})

describe("NPRAmount and AmountInWords (Svelte)", () => {
  test("Nepali by default from the provider", () => {
    render(AmountInWords, { props: { value: 150000 } })
    expect(screen.getByText("एक लाख पचास हजार रुपैयाँ मात्र")).toBeTruthy()
  })

  test("formats an amount", () => {
    const { container } = render(NPRAmount, { props: { value: 150000 } })
    const amount = container.querySelector('[data-slot="npr-amount"]')
    expect(amount?.textContent).toContain("१,५०,०००")
  })
})

describe("NepaliIdInput (Svelte)", () => {
  test("NID formats as typed and submits the cleaned value", async () => {
    const onValueChange = vi.fn()
    const { container } = render(NepaliIdInput, {
      props: { kind: "nid", name: "nid", onValueChange },
    })
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "१२३४५६७८९०")
    expect(field.value).toBe("123-456-789-0")
    expect(onValueChange).toHaveBeenLastCalledWith(
      "1234567890",
      expect.objectContaining({ valid: true }),
    )
    expect(container.querySelector<HTMLInputElement>('input[name="nid"]')?.value).toBe("1234567890")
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
})

describe("NepaliTextInput (Svelte)", () => {
  test("romanized typing becomes Devanagari, word by word", async () => {
    const onValueChange = vi.fn()
    render(NepaliTextInput, { props: { "aria-label": "Name", onValueChange } })
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "mero naam raam ho.")
    expect(field.value).toBe("मेरो नाम राम हो।")
    expect(onValueChange).toHaveBeenLastCalledWith("मेरो नाम राम हो।")
  })

  test("backspace edits the romanized word, not the Devanagari", async () => {
    render(NepaliTextInput, { props: { "aria-label": "Word" } })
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
    render(NepaliTextInput, { props: { "aria-label": "Mixed", onRomanChange } })
    const field = screen.getByRole("textbox") as HTMLInputElement
    await userEvent.type(field, "ghar ")
    await userEvent.keyboard("{Control>} {/Control}")
    expect(onRomanChange).toHaveBeenLastCalledWith(false)
    expect(field.hasAttribute("data-roman")).toBe(false)
    await userEvent.type(field, "home")
    expect(field.value).toBe("घर home")
  })

  test("textarea", async () => {
    render(NepaliTextarea, { props: { "aria-label": "Note", digits: "en" } })
    const field = screen.getByRole("textbox") as HTMLTextAreaElement
    await userEvent.type(field, "kitaab 2")
    expect(field.value).toBe("किताब 2")
  })
})
