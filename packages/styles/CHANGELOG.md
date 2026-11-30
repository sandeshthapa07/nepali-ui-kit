# @nepali-ui/styles

## 0.1.0

### Minor Changes

- e8c8d1c: Phase 1 components: range mode for `BsCalendar`, `NepaliDateRangePicker` with BS month and fiscal-year presets, `NepaliDateInput`, `NPRCurrencyInput` and `NPRAmount`, `AddressFields` and `ShippingBillingAddress`. Core gains `maskBsDate`, `parseBsInput`, `formatAmountInput` and range presets; data gains `Address`, `formatAddress` and `LocalLevelSource`.
- 97cf9a4: Phase 2: `BsMonthPicker`, `BsYearPicker` and `FiscalYearPicker` on a new `periodGrid` primitive; AD month labels and an events list for `BsCalendar` (dual and holiday calendars); `AmountInWords`; `NepaliIdInput` for PAN, VAT, citizenship, NID and passport numbers; and the new `@nepali-ui/schemas` package of Standard Schema validators. Core gains `checkId` and `ID_RULES`.
- af12045: Phase 3: `NepaliTextInput`, `NepaliTextarea` and `useRomanTyping` for romanized Nepali typing; `PaymentMethodSelect` on ui-sdk RadioGroup; `DeliverySlotPicker`. Core gains `transliterate`; data gains `deliveryZone` and `KATHMANDU_VALLEY_DISTRICTS`. The registry adds checkout and KYC form blocks.
