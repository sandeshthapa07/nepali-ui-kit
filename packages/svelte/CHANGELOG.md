# @nepali-ui/svelte

## 0.1.0

### Minor Changes

- 4679823: Phase 4: the ui-sdk primitives move to the new framework-free `@nepali-ui/primitives` (React re-exports them, so its API is unchanged), with `monthPickerPage` shared by every framework. New `@nepali-ui/vue` and `@nepali-ui/svelte` packages render the BS calendar (single and range, events, every part), the month picker, the period grid and the phone input. Calendar labels now keep their identity between syncs, which Svelte needs.
- cf504d4: Every headless component now exists for Vue and Svelte: year and fiscal year pickers, date picker, range picker, date input, NPR currency input with NPRAmount and AmountInWords, ID inputs, romanized Nepali text fields, address fields with shipping and billing, payment method select and delivery slot picker. Their rules now live once in `@nepali-ui/primitives` (romanized typing, date and amount input, ID state, address cascade, delivery days, payment methods, year and fiscal pages), and React calls the same functions.

### Patch Changes

- Updated dependencies [f68192e]
- Updated dependencies [e8c8d1c]
- Updated dependencies [97cf9a4]
- Updated dependencies [af12045]
- Updated dependencies [4679823]
- Updated dependencies [cf504d4]
  - @nepali-ui/data@0.1.0
  - @nepali-ui/core@0.1.0
  - @nepali-ui/primitives@0.1.0
