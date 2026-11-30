# @nepali-ui/vue

Headless Nepali Vue components on ui-sdk: BS calendar, month picker, period grid and phone input. Same data-slots as @nepali-ui/react, so @nepali-ui/styles works as is.

```vue
<script setup lang="ts">
import { BsCalendar } from "@nepali-ui/vue"
const date = ref<Date | null>(null)
</script>

<template><BsCalendar v-model:value="date" lang="ne" /></template>
```

Needs Vue 3.5+ and `@ui-sdk/vue` / `@ui-sdk/core` 0.1.0-beta.20.

Part of [Nepali UI](https://github.com/sandeshthapa07/nepali-ui-kit): docs and playground at https://sandeshthapa07.github.io/nepali-ui-kit/

MIT License
