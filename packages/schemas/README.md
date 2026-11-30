# @nepali-ui/schemas

Standard Schema validators for Nepali form values: phone, PAN, NID, BS dates, NPR amounts and addresses. Work with react-hook-form, TanStack Form and any Standard Schema consumer.

```ts
import { phone, nepalId, bsDate, amount, address } from "@nepali-ui/schemas"

phone({ allow: ["mobile"] })["~standard"].validate("9801234567") // { value: "+9779801234567" }
```

Standard Schema validators: use them with react-hook-form, TanStack Form and other consumers.

Part of [Nepali UI](https://github.com/sandeshthapa07/nepali-ui-kit): docs and playground at https://sandeshthapa07.github.io/nepali-ui-kit/

MIT License
