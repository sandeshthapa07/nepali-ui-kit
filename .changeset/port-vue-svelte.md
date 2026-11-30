---

"@nepali-ui/primitives": minor
"@nepali-ui/react": patch
"@nepali-ui/vue": minor
"@nepali-ui/svelte": minor
---

Every headless component now exists for Vue and Svelte: year and fiscal year pickers, date picker, range picker, date input, NPR currency input with NPRAmount and AmountInWords, ID inputs, romanized Nepali text fields, address fields with shipping and billing, payment method select and delivery slot picker. Their rules now live once in `@nepali-ui/primitives` (romanized typing, date and amount input, ID state, address cascade, delivery days, payment methods, year and fiscal pages), and React calls the same functions.
