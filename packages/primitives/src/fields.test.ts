import { EMPTY_ADDRESS } from "@nepali-ui/data"
import { describe, expect, test } from "vitest"
import {
  addressChoices,
  checkDateInput,
  deliveryDayOptions,
  editAmountInput,
  idInputState,
  maskDateInput,
  patchAddress,
  pickDeliveryDay,
  RomanTyper,
  readWard,
  withSameAsShipping,
  withShipping,
} from "./index"

describe("RomanTyper", () => {
  test("converts word by word and edits the buffered word", () => {
    const typer = new RomanTyper()
    let text = ""
    for (const char of "namaste") text = typer.apply(text, text + char)
    expect(text).toBe("नमस्ते")
    text = typer.apply(text, text.slice(0, -1))
    expect(text).toBe("नमस्त")
    text = typer.apply(text, `${text} `)
    for (const char of "ho.") text = typer.apply(text, text + char)
    expect(text).toBe("नमस्त हो।")
  })
  test("off passes text through", () => {
    expect(new RomanTyper().apply("", "a", false)).toBe("a")
  })
})

describe("date input", () => {
  test("mask and check", () => {
    expect(maskDateInput("20820112")).toBe("2082-01-12")
    expect(maskDateInput("12 Baisakh")).toBe("12 Baisakh")
    expect(checkDateInput("2082-01-12").date?.getDate()).toBe(25)
    expect(checkDateInput("2082-01").invalid).toBe(false)
    expect(checkDateInput("2082-01", { final: true }).invalid).toBe(true)
    expect(checkDateInput("2082-01-12", { max: new Date(2025, 0, 1) }).invalid).toBe(true)
  })
})

describe("editAmountInput", () => {
  test("keeps the caret after the same digit", () => {
    // Typing "0" at the end of "15000" makes "150000", grouped "1,50,000"; caret goes to the end.
    expect(editAmountInput("150000", 6)).toEqual({ text: "1,50,000", value: 150000, caret: 8 })
    // Caret after the "5" in "1,5,0000" (typed mid-text) stays after the 5.
    expect(editAmountInput("1,5,0000", 3).caret).toBe(3)
  })
})

describe("idInputState", () => {
  test("invalid only when full or touched", () => {
    expect(idInputState("pan", "12345").invalid).toBe(false)
    expect(idInputState("pan", "12345", { touched: true }).invalid).toBe(true)
    expect(idInputState("nid", "1234567890", { digits: "ne" }).shown).toBe("१२३-४५६-७८९-०")
  })
})

describe("address logic", () => {
  test("patch clears lower levels", () => {
    const start = {
      ...EMPTY_ADDRESS,
      provinceId: 3,
      districtId: "kathmandu",
      municipality: "x",
      ward: 2,
    }
    expect(patchAddress(start, { provinceId: 4 })).toMatchObject({
      districtId: null,
      municipality: "",
      ward: null,
    })
    expect(patchAddress(start, { municipality: "y" }).ward).toBe(2)
    expect(patchAddress(start, { municipality: "y" }, { localLevels: true }).ward).toBeNull()
  })
  test("choices and ward", () => {
    expect(addressChoices({ provinceId: 3 }, { provinces: [3] }).provinces).toHaveLength(1)
    expect(addressChoices({ provinceId: 3 }).districts).toHaveLength(13)
    expect(readWard("२६")).toBe(26)
  })
  test("shipping and billing", () => {
    const value = { shipping: EMPTY_ADDRESS, billing: EMPTY_ADDRESS, sameAsShipping: true }
    const shipping = { ...EMPTY_ADDRESS, provinceId: 1 }
    expect(withShipping(value, shipping).billing.provinceId).toBe(1)
    expect(
      withSameAsShipping(withShipping(value, shipping), false, EMPTY_ADDRESS).billing.provinceId,
    ).toBeNull()
  })
})

describe("delivery", () => {
  test("days and keeping the slot", () => {
    const days = deliveryDayOptions({ today: new Date(2025, 3, 25), days: 2, lang: "en" })
    expect(days.map((day) => day.label)).toEqual(["Today · 12 Baisakh", "Tomorrow · 13 Baisakh"])
    expect(days[1]?.disabled).toBe(true) // Saturday
    expect(
      pickDeliveryDay("2025-04-27", { date: new Date(2025, 3, 25), slot: "evening" })?.slot,
    ).toBe("evening")
  })
})
