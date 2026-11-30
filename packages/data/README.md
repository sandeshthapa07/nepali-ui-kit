# @nepali-ui/data

Nepal's provinces, districts and 753 local levels with ward counts, in Nepali and English, with stable ids, for address forms. Local levels load per province.

```ts
import { PROVINCES, getDistricts, loadLocalLevels, formatAddress } from "@nepali-ui/data"

const levels = await loadLocalLevels("kathmandu") // 11 local levels, loaded with Bagmati
```

Local-level data: [nepali-canonical](https://github.com/ritushishir/nepali-canonical), CC BY 4.0. See `sources/NOTICE.md`.

Part of [Nepali UI](https://github.com/sandeshthapa07/nepali-ui-kit): docs and playground at https://sandeshthapa07.github.io/nepali-ui-kit/

MIT License
