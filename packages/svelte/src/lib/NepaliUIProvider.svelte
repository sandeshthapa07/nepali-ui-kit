<!--
@component
Defaults for every Nepali UI component inside it: `lang`, `digits`, `weekStartsOn`. A component's
own prop always wins, and providers nest.
-->
<script lang="ts">
import type { Lang } from "@nepali-ui/core"
import type { Snippet } from "svelte"
import { provideNepaliUI, useNepaliUI } from "./provider.js"

let {
  lang,
  digits,
  weekStartsOn,
  children,
}: { lang?: Lang; digits?: Lang; weekStartsOn?: number; children?: Snippet } = $props()

const outer = useNepaliUI()
provideNepaliUI({
  get lang() {
    return lang ?? outer.lang
  },
  get digits() {
    return digits ?? lang ?? outer.digits
  },
  get weekStartsOn() {
    return weekStartsOn ?? outer.weekStartsOn
  },
})
</script>

{@render children?.()}
