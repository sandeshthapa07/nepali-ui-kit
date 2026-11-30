# @nepali-ui/svelte

Headless Nepali Svelte 5 components on ui-sdk: BS calendar, date and range pickers, period pickers, phone, date, currency, ID and romanized text inputs, address and checkout fields. Same data-slots as @nepali-ui/react, so @nepali-ui/styles works as is.

```svelte
<script lang="ts">
  import { BsCalendar } from "@nepali-ui/svelte"
  let date = $state<Date | null>(null)
</script>

<BsCalendar bind:value={date} lang="ne" />
```

Needs Svelte 5.33+ and `@ui-sdk/svelte` / `@ui-sdk/core` 0.1.0-beta.20.

Part of [Nepali UI](https://github.com/sandeshthapa07/nepali-ui-kit): docs and playground at https://sandeshthapa07.github.io/nepali-ui-kit/

MIT License
