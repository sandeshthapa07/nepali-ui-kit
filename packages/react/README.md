# @nepali-ui/react

Headless, customizable Nepali React components built on ui-sdk: BS calendar and date picker, phone input and more.

```tsx
import { NepaliUIProvider, NepaliDatePicker, PhoneInput } from "@nepali-ui/react"
import "@nepali-ui/styles/theme.css"

;<NepaliUIProvider lang="ne">
  <NepaliDatePicker name="date" />
  <PhoneInput name="phone" />
</NepaliUIProvider>
```

Needs React 19 and `@ui-sdk/react` / `@ui-sdk/core` 0.1.0-beta.20.

Part of [Nepali UI](https://github.com/sandeshthapa07/nepali-ui-kit): docs and playground at https://sandeshthapa07.github.io/nepali-ui-kit/

MIT License
