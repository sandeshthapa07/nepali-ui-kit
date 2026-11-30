/**
 * The logic of the Nepali form fields, with no framework: each React, Vue and Svelte component
 * keeps its own state and calls these, so all three behave the same.
 */
import {
  checkId,
  formatAmountInput,
  formatBs,
  type Grouping,
  ID_RULES,
  type IdRule,
  isRomanKey,
  type Lang,
  maskBsDate,
  type NepalIdKind,
  type Pattern,
  parseAmount,
  parseBsInput,
  toIsoDate,
  transliterate,
} from "@nepali-ui/core"

// Romanized typing

/**
 * Turns romanized typing into Devanagari as it happens. Give `apply` the field's text before and
 * after each edit; it returns the text to show. Letters typed at the end are held as the current
 * word, so `n`, `na`, `nam`… show न, न, नम…; backspace edits that word's letters. A space,
 * punctuation, or an edit anywhere else ends the word.
 */
export class RomanTyper {
  private roman = ""
  private shown = ""

  constructor(private readonly options: { digits?: Lang } = {}) {}

  /** The romanized letters of the word being typed, for a hint like "namas → नमस". */
  get buffer(): string {
    return this.roman
  }

  /** Ends the word, after a blur or an outside change. */
  reset(): void {
    this.roman = ""
    this.shown = ""
  }

  apply(previous: string, next: string, enabled = true): string {
    if (!enabled) {
      this.reset()
      return next
    }
    const base = previous.slice(0, previous.length - this.shown.length)
    const convert = (roman: string) =>
      transliterate(roman, { digits: (this.options.digits ?? "ne") === "ne", purnabiram: true })
    if (next.length === previous.length + 1 && next.startsWith(previous)) {
      const char = next.slice(-1)
      if (isRomanKey(char)) {
        this.roman += char
        this.shown = convert(this.roman)
        return base + this.shown
      }
      this.reset()
      return previous + convert(char)
    }
    if (next.length === previous.length - 1 && previous.startsWith(next) && this.roman) {
      this.roman = this.roman.slice(0, -1)
      this.shown = convert(this.roman)
      return base + this.shown
    }
    this.reset()
    return next
  }
}

// BS date text

/** Groups digits as they're typed (`20820112` → `2082-01-12`); text with month names is left alone. */
export function maskDateInput(text: string): string {
  return /^[\d०-९\s\-/.]*$/.test(text) ? maskBsDate(text) : text
}

export interface DateInputCheck {
  /** The day the text names, inside `min` and `max`, or `null`. */
  date: Date | null
  empty: boolean
  /** Wrong rather than unfinished: a full-length or blurred text that isn't a day in range. */
  invalid: boolean
}

/**
 * Reads a BS date field's text. Partial input isn't invalid until it's full length, or `final`
 * (on blur).
 */
export function checkDateInput(
  text: string,
  options: { min?: Date; max?: Date; patterns?: readonly string[]; final?: boolean } = {},
): DateInputCheck {
  if (!text.trim()) return { date: null, empty: true, invalid: false }
  const parsed = parseBsInput(text, options.patterns)
  const iso = parsed ? toIsoDate(parsed) : ""
  const inside =
    !!parsed &&
    (!options.min || iso >= toIsoDate(options.min)) &&
    (!options.max || iso <= toIsoDate(options.max))
  if (parsed && inside) return { date: parsed, empty: false, invalid: false }
  const invalid = !!options.final || !!parsed || text.replace(/\s/g, "").length >= 10
  return { date: null, empty: false, invalid }
}

/** How a date field writes a day back: `"YYYY-MM-DD"` by default, in the field's digits. */
export function writeDateInput(
  date: Date | null,
  options: { format?: Pattern; lang?: Lang; digits?: Lang } = {},
): string {
  if (!date) return ""
  const lang = options.lang ?? "ne"
  return formatBs(date, options.format ?? "YYYY-MM-DD", { lang, digits: options.digits ?? lang })
}

// Amounts

const AMOUNT_CHAR = /[\d०-९.]/

export interface AmountEdit {
  /** The text to show, grouped. */
  text: string
  /** The amount, or `null` while empty. */
  value: number | null
  /** Where to put the caret in `text`, or `null` when the edit didn't say where it was. */
  caret: number | null
}

/**
 * Groups an amount field's text after an edit and keeps the caret after the same digit it
 * followed, though commas came or went. `caret` is the caret in `next` before grouping.
 */
export function editAmountInput(
  next: string,
  caret: number | null,
  options: { grouping?: Grouping; decimals?: number; digits?: Lang } = {},
): AmountEdit {
  const text = formatAmountInput(next, options)
  let position: number | null = null
  if (caret !== null) {
    const digitsBefore = (next.slice(0, caret).match(new RegExp(AMOUNT_CHAR, "g")) ?? []).length
    let seen = 0
    position = 0
    while (position < text.length && seen < digitsBefore) {
      if (AMOUNT_CHAR.test(text[position] ?? "")) seen++
      position++
    }
  }
  return { text, value: parseAmount(text), caret: position }
}

/** An amount field's text for a value set from outside. */
export function writeAmountInput(
  value: number | null,
  options: { grouping?: Grouping; decimals?: number; digits?: Lang } = {},
): string {
  return value === null ? "" : formatAmountInput(String(value), options)
}

/** Whether an amount breaks `min` or `max`. */
export function amountOutOfRange(value: number | null, min?: number, max?: number): boolean {
  return (
    value !== null && ((min !== undefined && value < min) || (max !== undefined && value > max))
  )
}

// ID numbers

export interface IdInputState {
  /** The cleaned value to store and submit. */
  value: string
  /** What the field shows: formatted, in `digits`. */
  shown: string
  valid: boolean
  /** Full length or blurred, and not valid. */
  invalid: boolean
}

/** The state of an ID field holding `value`, after `touched` (a blur) or not. */
export function idInputState(
  kind: NepalIdKind,
  value: string,
  options: { touched?: boolean; rule?: IdRule; digits?: Lang } = {},
): IdInputState {
  const rule = options.rule ?? ID_RULES[kind]
  const check = checkId(kind, value, rule)
  const full = check.value.length >= rule.maxLength
  const shown =
    options.digits === "ne"
      ? check.formatted.replace(/\d/g, (d) => "०१२३४५६७८९"[Number(d)] ?? d)
      : check.formatted
  return {
    value: check.value,
    shown,
    valid: check.valid,
    invalid: check.value !== "" && !check.valid && (full || !!options.touched),
  }
}

/** Placeholders that show each ID's shape. */
export const ID_PLACEHOLDERS: Readonly<Record<NepalIdKind, string>> = {
  pan: "123456789",
  vat: "123456789",
  citizenship: "27-01-73-01234",
  nid: "123-456-789-0",
  passport: "PA1234567",
}
