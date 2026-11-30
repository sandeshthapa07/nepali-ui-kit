import type { Lang } from "./digits"

/**
 * Nepali words for 0–99. Nepali numbers below 100 are irregular, so each has its own word.
 * Spellings vary between writers; pass `numberWords` to `numberToWords` to use your own.
 */
export const NE_NUMBER_WORDS: readonly string[] = [
  "शून्य",
  "एक",
  "दुई",
  "तीन",
  "चार",
  "पाँच",
  "छ",
  "सात",
  "आठ",
  "नौ",
  "दश",
  "एघार",
  "बाह्र",
  "तेह्र",
  "चौध",
  "पन्ध्र",
  "सोह्र",
  "सत्र",
  "अठार",
  "उन्नाइस",
  "बीस",
  "एक्काइस",
  "बाइस",
  "तेइस",
  "चौबीस",
  "पच्चीस",
  "छब्बीस",
  "सत्ताइस",
  "अठ्ठाइस",
  "उनन्तीस",
  "तीस",
  "एकतीस",
  "बत्तीस",
  "तेत्तीस",
  "चौँतीस",
  "पैँतीस",
  "छत्तीस",
  "सैँतीस",
  "अठतीस",
  "उनन्चालीस",
  "चालीस",
  "एकचालीस",
  "बयालीस",
  "त्रिचालीस",
  "चवालीस",
  "पैँतालीस",
  "छयालीस",
  "सतचालीस",
  "अठचालीस",
  "उनन्पचास",
  "पचास",
  "एकाउन्न",
  "बाउन्न",
  "त्रिपन्न",
  "चउन्न",
  "पचपन्न",
  "छपन्न",
  "सन्ताउन्न",
  "अन्ठाउन्न",
  "उनन्साठी",
  "साठी",
  "एकसट्ठी",
  "बयसट्ठी",
  "त्रिसट्ठी",
  "चौंसट्ठी",
  "पैंसट्ठी",
  "छयसट्ठी",
  "सतसट्ठी",
  "अठसट्ठी",
  "उनन्सत्तरी",
  "सत्तरी",
  "एकहत्तर",
  "बहत्तर",
  "त्रिहत्तर",
  "चौहत्तर",
  "पचहत्तर",
  "छयहत्तर",
  "सतहत्तर",
  "अठहत्तर",
  "उनासी",
  "असी",
  "एकासी",
  "बयासी",
  "त्रियासी",
  "चौरासी",
  "पचासी",
  "छयासी",
  "सतासी",
  "अठासी",
  "उनान्नब्बे",
  "नब्बे",
  "एकानब्बे",
  "बयानब्बे",
  "त्रियानब्बे",
  "चौरानब्बे",
  "पञ्चानब्बे",
  "छयानब्बे",
  "सन्तानब्बे",
  "अन्ठानब्बे",
  "उनान्सय",
]

const EN_ONES = [
  "Zero",
  "One",
  "Two",
  "Three",
  "Four",
  "Five",
  "Six",
  "Seven",
  "Eight",
  "Nine",
  "Ten",
  "Eleven",
  "Twelve",
  "Thirteen",
  "Fourteen",
  "Fifteen",
  "Sixteen",
  "Seventeen",
  "Eighteen",
  "Nineteen",
]
const EN_TENS = [
  "",
  "",
  "Twenty",
  "Thirty",
  "Forty",
  "Fifty",
  "Sixty",
  "Seventy",
  "Eighty",
  "Ninety",
]

/** The South Asian scale, largest first: खर्ब (10¹¹) down to सय (10²). */
const SCALES = [
  { value: 1e11, ne: "खर्ब", en: "Kharab" },
  { value: 1e9, ne: "अर्ब", en: "Arab" },
  { value: 1e7, ne: "करोड", en: "Crore" },
  { value: 1e5, ne: "लाख", en: "Lakh" },
  { value: 1e3, ne: "हजार", en: "Thousand" },
  { value: 1e2, ne: "सय", en: "Hundred" },
] as const

export interface NumberToWordsOptions {
  /** Default `"en"`. */
  lang?: Lang
  /** Nepali words for 0–99, to replace `NE_NUMBER_WORDS`. */
  numberWords?: readonly string[]
}

function below100(n: number, lang: Lang, words: readonly string[]): string {
  if (lang === "ne") return words[n] ?? String(n)
  if (n < 20) return EN_ONES[n] ?? String(n)
  const tens = EN_TENS[Math.floor(n / 10)] ?? ""
  return n % 10 === 0 ? tens : `${tens} ${EN_ONES[n % 10]}`
}

/**
 * A whole number in words on the lakh/crore scale:
 * `numberToWords(150000)` → `"One Lakh Fifty Thousand"`, `numberToWords(150000, { lang: "ne" })` → `"एक लाख पचास हजार"`.
 * Throws a RangeError for negative, fractional or unsafe numbers.
 */
export function numberToWords(value: number, options: NumberToWordsOptions = {}): string {
  const { lang = "en", numberWords = NE_NUMBER_WORDS } = options
  if (!Number.isSafeInteger(value) || value < 0) {
    throw new RangeError(
      `numberToWords needs a whole number from 0 to ${Number.MAX_SAFE_INTEGER}; got ${value}`,
    )
  }
  if (value < 100) return below100(value, lang, numberWords)
  const parts: string[] = []
  let rest = value
  for (const scale of SCALES) {
    if (rest < scale.value) continue
    const count = Math.floor(rest / scale.value)
    rest -= count * scale.value
    parts.push(`${numberToWords(count, options)} ${scale[lang]}`)
  }
  if (rest > 0) parts.push(below100(rest, lang, numberWords))
  return parts.join(" ")
}

export interface AmountInWordsOptions extends NumberToWordsOptions {
  /** Ends with "Only" / "मात्र", as on cheques and invoices. Default `true`. */
  only?: boolean
}

/**
 * An amount of rupees in words, with paisa when it has any:
 * `amountInWords(1500.5)` → `"One Thousand Five Hundred Rupees and Fifty Paisa Only"`,
 * `amountInWords(1500.5, { lang: "ne" })` → `"एक हजार पाँच सय रुपैयाँ पचास पैसा मात्र"`.
 */
export function amountInWords(amount: number, options: AmountInWordsOptions = {}): string {
  const { lang = "en", only = true } = options
  if (!Number.isFinite(amount) || amount < 0) {
    throw new RangeError(`amountInWords needs an amount of 0 or more; got ${amount}`)
  }
  const totalPaisa = Math.round(amount * 100)
  const rupees = Math.floor(totalPaisa / 100)
  const paisa = totalPaisa % 100
  const out: string[] = []
  if (rupees > 0 || paisa === 0) {
    out.push(`${numberToWords(rupees, options)} ${lang === "ne" ? "रुपैयाँ" : "Rupees"}`)
  }
  if (paisa > 0) {
    if (out.length && lang === "en") out.push("and")
    out.push(`${numberToWords(paisa, options)} ${lang === "ne" ? "पैसा" : "Paisa"}`)
  }
  if (only) out.push(lang === "ne" ? "मात्र" : "Only")
  return out.join(" ")
}
