// BS calendar: conversion, formatting, parsing, fiscal years and the month grid all come from
// nepali-day-picker, so there is one source of truth for Bikram Sambat dates.
export * from "nepali-day-picker"
export {
  type FormatNprOptions,
  formatNpr,
  type Grouping,
  groupDigits,
  parseAmount,
} from "./currency"
export {
  addBsMonths,
  addDays,
  type BsMonth,
  bsMonthOf,
  fromIsoDate,
  parseBsMonthKey,
  startOfBsMonth,
  toBsMonthKey,
  toIsoDate,
} from "./date"
export { formatDigits, hasNepaliDigits, type Lang } from "./digits"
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
  type AmountInWordsOptions,
  amountInWords,
  NE_NUMBER_WORDS,
  type NumberToWordsOptions,
  numberToWords,
} from "./words"
