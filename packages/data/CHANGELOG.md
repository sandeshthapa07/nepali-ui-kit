# @nepali-ui/data

## 0.1.0

### Minor Changes

- f68192e: All 753 local levels with their ward counts, in Nepali and English, loaded per province with `loadLocalLevels(districtId)` (pass it to `AddressFields` as `localLevels`), or all at once from `@nepali-ui/data/local-levels`. `LocalLevel` gains `shortName`. Data from nepali-canonical (CC BY 4.0), with ward counts checked against the Department of Postal Services' directory; see `sources/NOTICE.md`.
- e8c8d1c: Phase 1 components: range mode for `BsCalendar`, `NepaliDateRangePicker` with BS month and fiscal-year presets, `NepaliDateInput`, `NPRCurrencyInput` and `NPRAmount`, `AddressFields` and `ShippingBillingAddress`. Core gains `maskBsDate`, `parseBsInput`, `formatAmountInput` and range presets; data gains `Address`, `formatAddress` and `LocalLevelSource`.
- af12045: Phase 3: `NepaliTextInput`, `NepaliTextarea` and `useRomanTyping` for romanized Nepali typing; `PaymentMethodSelect` on ui-sdk RadioGroup; `DeliverySlotPicker`. Core gains `transliterate`; data gains `deliveryZone` and `KATHMANDU_VALLEY_DISTRICTS`. The registry adds checkout and KYC form blocks.
