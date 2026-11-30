# @nepali-ui/core

Framework-free helpers for Nepali UIs: digits, NPR and lakh/crore formatting, amounts in words, phone numbers and BS dates.

```ts
import { formatNpr, amountInWords, parsePhone, formatBs } from "@nepali-ui/core"

formatNpr(150000, { symbol: "रु", digits: "ne" }) // "रु १,५०,०००.००"
amountInWords(1500.5) // "One Thousand Five Hundred Rupees and Fifty Paisa Only"
parsePhone("9801234567")?.operator // "ncell"
```

Part of [Nepali UI](https://github.com/sandeshthapa07/nepali-ui-kit): docs and playground at https://sandeshthapa07.github.io/nepali-ui-kit/

MIT License
