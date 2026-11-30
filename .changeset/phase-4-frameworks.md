---

"@nepali-ui/primitives": minor
"@nepali-ui/react": minor
"@nepali-ui/vue": minor
"@nepali-ui/svelte": minor
---

Phase 4: the ui-sdk primitives move to the new framework-free `@nepali-ui/primitives` (React re-exports them, so its API is unchanged), with `monthPickerPage` shared by every framework. New `@nepali-ui/vue` and `@nepali-ui/svelte` packages render the BS calendar (single and range, events, every part), the month picker, the period grid and the phone input. Calendar labels now keep their identity between syncs, which Svelte needs.
