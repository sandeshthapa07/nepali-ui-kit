# Nepali UI

Highly customizable Nepali components for React, built on [ui-sdk](https://ui-sdk.dev) behaviors and
[nepali-day-picker](https://www.npmjs.com/package/nepali-day-picker) for every Bikram Sambat date.

Take only what you need:

| Level       | What you get                                                                          | Install                                                                       |
| ----------- | ------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Logic       | Digits, NPR and lakh/crore, amounts in words, phone parsing, BS dates                 | `@nepali-ui/core`                                                             |
| Data        | Provinces, districts and all 753 local levels with ward counts, in Nepali and English | `@nepali-ui/data`                                                             |
| Validation  | Standard Schema validators for phone, IDs, BS dates, amounts, addresses               | `@nepali-ui/schemas`                                                          |
| Headless    | Accessible parts with no styles, styled by `data-slot`                                | `@nepali-ui/react`                                                            |
| Vue, Svelte | The calendar, month picker, period grid and phone input for Vue 3.5+ and Svelte 5     | `@nepali-ui/vue`, `@nepali-ui/svelte`                                         |
| Plain CSS   | A theme for the headless parts, with tokens and dark mode                             | `@nepali-ui/styles`                                                           |
| Styled      | Tailwind components you copy into your project and own                                | `npx shadcn add https://sandeshthapa07.github.io/nepali-ui-kit/r/<item>.json` |

## Packages

```
packages/
  core/     @nepali-ui/core    framework-free helpers; re-exports nepali-day-picker's core
  data/     @nepali-ui/data    7 provinces, 77 districts, 753 local levels with wards, stable ids
  primitives/ @nepali-ui/primitives framework-free logic: ui-sdk primitives and every field's rules
  react/    @nepali-ui/react   calendar, date/range pickers, date input, phone, NPR amount, address forms
  vue/      @nepali-ui/vue     every component for Vue, on @ui-sdk/vue
  svelte/   @nepali-ui/svelte  the same for Svelte 5, on @ui-sdk/svelte
  schemas/  @nepali-ui/schemas Standard Schema validators, no dependencies
  styles/   @nepali-ui/styles  tokens.css, theme.css (in the `nepali-ui` cascade layer)
apps/
  docs/     playground + shadcn registry (registry.json → public/r)
```

## Quick start

```tsx
import { NepaliUIProvider, NepaliDatePicker, PhoneInput } from "@nepali-ui/react"
import { NEPAL_HOLIDAYS } from "nepali-day-picker/holidays"
import "@nepali-ui/styles/theme.css"

;<NepaliUIProvider lang="ne">
  <NepaliDatePicker name="date" events={NEPAL_HOLIDAYS} max={new Date()} />
  <PhoneInput name="phone" allow={["mobile"]} />
</NepaliUIProvider>
```

Values are plain `Date`s, as in nepali-day-picker; forms submit the day as AD `YYYY-MM-DD` and
phone numbers as `+977…`.

## Vue and Svelte

Every headless component also comes for Vue and Svelte. All three frameworks call the same
logic in `@nepali-ui/primitives` and render the same `data-slot`s, so they behave alike and
`@nepali-ui/styles/theme.css` styles them all.

```vue
<script setup lang="ts">
import { BsCalendar, PhoneInput } from "@nepali-ui/vue"
const date = ref<Date | null>(null)
</script>

<template>
  <BsCalendar v-model:value="date" lang="ne" />
  <PhoneInput name="phone" />
</template>
```

```svelte
<script lang="ts">
  import { BsCalendar, PhoneInput } from "@nepali-ui/svelte"
  let date = $state<Date | null>(null)
</script>

<BsCalendar bind:value={date} lang="ne" />
<PhoneInput name="phone" />
```

Parts and custom layouts work as in React: Vue passes state through scoped slots (`#default="{ state }"`),
Svelte through snippets. Where React takes a function (`renderCalendar`, a range calendar's `render`,
legends, payment icons), Vue takes a slot and Svelte a snippet. Two naming differences: Vue's
`FiscalYearPicker` takes `yearStyle` (Vue reserves `style`), and Svelte's period pickers have a fixed
layout without React's `PeriodPicker*` parts. The registry's styled components and blocks are React only.

## Address data

`@nepali-ui/data` has all 753 local levels (6 metropolitan cities, 11 sub-metropolitan cities, 276
municipalities, 460 rural municipalities) with their 6,743 wards, from
[nepali-canonical](https://github.com/ritushishir/nepali-canonical) (CC BY 4.0). Each province is a
separate file of about 4 KB gzipped, loaded when a district in it is chosen:

```tsx
import { loadLocalLevels } from "@nepali-ui/data"

;<AddressFields localLevels={loadLocalLevels} /> // municipality and ward become selects
```

Servers can import everything at once from `@nepali-ui/data/local-levels` (`LOCAL_LEVELS`,
`getLocalLevels`, `getLocalLevel`). Ids look like `kathmandu-kathmandu` and stay stable; store those.

## How to customize

1. **Props and the provider.** `lang`, `digits`, `weekStartsOn`, `labels`, `min`, `max`,
   `isDateDisabled`, `events`, `allow`, `operators`. A component's prop beats the provider.
2. **Tokens.** Override `--np-*` variables (`--np-primary`, `--np-holiday`, `--np-radius`, …).
3. **Styles by state.** Every part has a `data-slot` and state attributes, such as
   `[data-slot="bs-calendar-day"][data-holiday]` or Tailwind's `data-holiday:text-red-600`.
4. **Composition.** Lay out the parts yourself, drop some, or wrap them:

   ```tsx
   <BsCalendar value={date} onValueChange={setDate}>
     <BsCalendarMonthSelect />
     <BsCalendarYearSelect />
     <BsCalendarGrid>
       <BsCalendarWeekdays />
       <BsCalendarWeeks>
         {(cell) => (
           <BsCalendarDay value={cell.key}>
             {(day) => <>{day.label}<small>{day.adLabel}</small></>}
           </BsCalendarDay>
         )}
       </BsCalendarWeeks>
     </BsCalendarGrid>
   </BsCalendar>
   ```

5. **Own the code.** Add a styled component from the registry and edit the file.
6. **Behavior only.** The primitives (`bsCalendar`, `phoneInput`) are ui-sdk `definePrimitive`
   definitions, so they can be rendered by ui-sdk's Vue, Svelte, Solid and Web Component adapters later.

**Tailwind and the plain theme together:** declare the layer order before both imports, so a
Tailwind class always beats the theme:

```css
@layer theme, base, nepali-ui, components, utilities;
@import "tailwindcss";
@import "@nepali-ui/styles/theme.css";
```

## Develop

```sh
pnpm install
pnpm dev             # docs playground at http://localhost:5173
pnpm build           # every package, the registry and the docs
pnpm test            # Vitest: core, data, and React components in jsdom
pnpm typecheck
pnpm lint            # Biome
pnpm changeset       # record a release note
```

## Components

| Component                                                                                                | Entry                                | Highlights                                                                                |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------ | ----------------------------------------------------------------------------------------- |
| `BsCalendar`                                                                                             | `@nepali-ui/react/bs-calendar`       | Single or range mode, holidays, `maxDays`, month/year selects, BS keyboard paging         |
| `NepaliDatePicker`                                                                                       | `@nepali-ui/react/date-picker`       | ui-sdk Popover, hidden AD input, `renderCalendar` for a styled calendar                   |
| `NepaliDateRangePicker`                                                                                  | `@nepali-ui/react/date-range-picker` | Presets: today, last 7/30 days, this/last BS month, this/last fiscal year                 |
| `NepaliDateInput`                                                                                        | `@nepali-ui/react/date-input`        | `20820112` → `2082-01-12` as typed, Nepali digits and month names                         |
| `PhoneInput`                                                                                             | `@nepali-ui/react/phone-input`       | +977, operator badge, mobile/landline rules                                               |
| `NPRCurrencyInput`, `NPRAmount`                                                                          | `@nepali-ui/react/currency-input`    | Lakh/crore grouping while typing, amount in words                                         |
| `AddressFields`                                                                                          | `@nepali-ui/react/address`           | Province → district → municipality → ward cascade, `filter`, pluggable `localLevels`      |
| `ShippingBillingAddress`                                                                                 | `@nepali-ui/react/address`           | Same-as-shipping checkbox; billing mirrors shipping until unchecked                       |
| `BsMonthPicker`, `BsYearPicker`, `FiscalYearPicker`                                                      | `@nepali-ui/react/period-picker`     | Paged grids, current period marked, arrow keys; `PeriodGrid` for your own periods         |
| `BsCalendarHeading` `adLabel`, `BsCalendarEvents`                                                        | `@nepali-ui/react/bs-calendar`       | Dual BS/AD headings and the month's holiday list (holiday calendar)                       |
| `AmountInWords`                                                                                          | `@nepali-ui/react/currency-input`    | Rupees and paisa in Nepali or English words                                               |
| `NepaliIdInput` and `PANInput`, `VATInput`, `CitizenshipNumberInput`, `NationalIdInput`, `PassportInput` | `@nepali-ui/react/id-input`          | Cleans, formats and checks as typed; rules overridable                                    |
| `NepaliTextInput`, `NepaliTextarea`, `useRomanTyping`                                                    | `@nepali-ui/react/text-input`        | Romanized typing → Devanagari (`namaste` → नमस्ते); Ctrl+Space toggles                      |
| `PaymentMethodSelect`                                                                                    | `@nepali-ui/react/checkout`          | eSewa, Khalti, connectIPS, Fonepay, card, COD as ui-sdk radio cards; bring your own logos |
| `DeliverySlotPicker`                                                                                     | `@nepali-ui/react/checkout`          | Day (आज, भोलि, BS date) and time slot; skips Saturdays and holidays                       |

Blocks in the registry: `checkout-form` (with delivery fees by `deliveryZone`) and `kyc-form`, both validated with `@nepali-ui/schemas`.

Every one of them also ships as a styled Tailwind item in the registry (`apps/docs/registry.json`).

## Status

Phases 0–4 of the plan. Known gaps before a first release:

- **ui-sdk is in beta** and pinned to `0.1.0-beta.20`; it needs React 19.
- **Local-level spellings:** ward counts and types for all 753 local levels are confirmed against
  the postal directory, but 153 Nepali names differ between sources; a Nepali speaker should settle
  them from `packages/data/sources/spelling-review.csv` (see `sources/NOTICE.md`).
- **Have a Nepali speaker review** `NE_NUMBER_WORDS` (0–99) and the district spellings, and check
  `MOBILE_OPERATORS` prefixes against current NTA allocations, and `ID_RULES` (NID length and
  grouping, passport format) against the issuing offices. All of them can be overridden.
- **Legacy fonts:** Preeti-to-Unicode conversion isn't included yet; it needs a verified mapping table.
- jsdom tests stub the popover and animation APIs; keyboard and screen-reader checks still need a browser.
