import { describe, expect, test } from "vitest"
import { address, amount, bsDate, bsDateRange, nepalId, optional, phone } from "./index"

const run = <O>(s: { "~standard": { validate: (v: unknown) => unknown } }, value: unknown) =>
  s["~standard"].validate(value) as {
    value?: O
    issues?: { message: string; path?: PropertyKey[] }[]
  }

describe("phone", () => {
  test("outputs +977 and checks kind", () => {
    expect(run(phone(), "९८४१२३४५६७").value).toBe("+9779841234567")
    expect(run(phone({ allow: ["mobile"], lang: "en" }), "01-4123456").issues?.[0]?.message).toBe(
      "Enter a mobile number",
    )
    expect(run(phone(), "").issues?.[0]?.message).toBe("फोन नम्बर लेख्नुहोस्")
  })
  test("optional", () => {
    expect(run(optional(phone()), "").value).toBeNull()
  })
})

describe("nepalId", () => {
  test("PAN", () => {
    expect(run(nepalId("pan"), "१२३४५६७८९").value).toBe("123456789")
    expect(run(nepalId("pan", { lang: "en" }), "123").issues?.[0]?.message).toBe(
      "This PAN isn't valid",
    )
  })
})

describe("bsDate", () => {
  test("text or Date, with bounds", () => {
    const parsed = run<Date>(bsDate(), "2082-01-12").value
    expect(parsed?.getTime()).toBe(new Date(2025, 3, 25).getTime())
    expect(
      run(bsDate({ lang: "en", max: new Date(2025, 0, 1) }), new Date(2025, 3, 25)).issues?.[0]
        ?.message,
    ).toBe("This date is too late")
    expect(run(bsDate({ lang: "en" }), "2082-01-40").issues?.[0]?.message).toBe(
      "This date isn't valid",
    )
  })
  test("range order and length", () => {
    const schema = bsDateRange({ lang: "en", maxDays: 7 })
    expect(run(schema, { from: "2082-01-12", to: "2082-01-10" }).issues?.[0]).toEqual({
      message: "The start must be before the end",
      path: ["to"],
    })
    expect(run(schema, { from: "2082-01-01", to: "2082-01-20" }).issues?.[0]?.message).toBe(
      "This range is too long",
    )
    expect(run(schema, { from: "2082-01-01", to: "2082-01-07" }).issues).toBeUndefined()
  })
})

describe("amount", () => {
  test("parses grouped text and checks bounds", () => {
    expect(run(amount(), "रु १,५०,०००.५०").value).toBe(150000.5)
    expect(run(amount({ lang: "en", max: 1000 }), 5000).issues?.[0]?.message).toBe(
      "This amount is too large",
    )
    expect(run(amount({ lang: "en" }), 1.234).issues?.[0]?.message).toBe("This amount isn't valid")
  })
})

describe("address", () => {
  test("an issue per missing field, with paths", () => {
    const result = run(address({ lang: "en" }), { provinceId: 3 })
    expect(result.issues?.map((issue) => issue.path?.[0])).toEqual([
      "districtId",
      "municipality",
      "ward",
    ])
  })
  test("district must be in the province", () => {
    const result = run(address({ lang: "en", required: [] }), {
      provinceId: 1,
      districtId: "kathmandu",
    })
    expect(result.issues?.[0]).toEqual({
      message: "This district isn't in the province",
      path: ["districtId"],
    })
  })
  test("complete address passes", () => {
    const value = { provinceId: 3, districtId: "kathmandu", municipality: "Kathmandu", ward: 26 }
    expect(run(address(), value).value).toMatchObject(value)
  })
})
