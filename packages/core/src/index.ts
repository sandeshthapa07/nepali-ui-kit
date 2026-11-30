// BS calendar: conversion, formatting, parsing, fiscal years and the month grid all come from
// nepali-day-picker, so there is one source of truth for Bikram Sambat dates.
export * from "nepali-day-picker"
export {
  type FormatAmountInputOptions,
  type FormatNprOptions,
  formatAmountInput,
  formatNpr,
  type Grouping,
  groupDigits,
  parseAmount,
} from "./currency"
export {
  addBsMonths,
  addDays,
  BS_INPUT_PATTERNS,
  type BsMonth,
  bsMonthOf,
  fromIsoDate,
  maskBsDate,
  parseBsInput,
  parseBsMonthKey,
  startOfBsMonth,
  toBsMonthKey,
  toIsoDate,
} from "./date"
export { formatDigits, hasNepaliDigits, type Lang } from "./digits"
export { checkId, ID_RULES, type IdCheck, type IdRule, type NepalIdKind } from "./ids"
export {
  type FormatPhoneOptions,
  formatPhone,
  MOBILE_OPERATORS,
  normalizePhone,
  type ParsePhoneOptions,
  type PhoneInfo,
  type PhoneType,
  parsePhone,
} from "./phone"
export {
  type DateRange,
  DEFAULT_RANGE_PRESETS,
  getRangePresets,
  type RangePreset,
  type RangePresetId,
  rangeForPreset,
} from "./presets"
export { isRomanKey, type TransliterateOptions, transliterate } from "./transliterate"
export {
  type AmountInWordsOptions,
  amountInWords,
  NE_NUMBER_WORDS,
  type NumberToWordsOptions,
  numberToWords,
} from "./words"
