import { describe, expect, test } from "vitest"
import { transliterate } from "./index"

describe("transliterate", () => {
  test.each([
    ["namaste", "नमस्ते"],
    ["nepaal", "नेपाल"],
    ["raam", "राम"],
    ["ram", "रम"],
    ["NYaan", "ञान"],
    ["kaaThamaaDauM", "काठमाडौं"],
    ["dhanyabaad", "धन्यबाद"],
    ["mero naam", "मेरो नाम"],
    ["chiyaa", "चिया"],
    ["kshatriya", "क्षत्रिय"],
    ["gyaan", "ज्ञान"],
    ["haa~s", "हाँस"],
    ["bidwaanx", "बिद्वान्"],
    ["aamaa", "आमा"],
    ["ghar 12.", "घर १२।"],
  ])("%s → %s", (roman, devanagari) => {
    expect(transliterate(roman)).toBe(devanagari)
  })

  test("leaves Devanagari and punctuation alone; digits optional", () => {
    expect(transliterate("नमस्ते, saathi!")).toBe("नमस्ते, साथि!")
    expect(transliterate("12.5", { digits: false, purnabiram: false })).toBe("12.5")
  })
})
