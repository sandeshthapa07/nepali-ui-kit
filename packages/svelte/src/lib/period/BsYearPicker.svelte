<!--
@component
Picks a BS year from pages of twelve. Bind `value` with a year number; submits `"YYYY"` under
`name`.
-->
<script lang="ts">
import type { Lang } from "@nepali-ui/core"
import { initialYearPageStart, type YearPageOptions, yearPickerPage } from "@nepali-ui/primitives"
import { untrack } from "svelte"
import type { HTMLAttributes } from "svelte/elements"
import { useNepaliUI } from "../provider.js"
import PeriodPickerFrame from "./PeriodPickerFrame.svelte"

let {
  value = $bindable(),
  defaultValue = null,
  onValueChange,
  min,
  max,
  pageSize = 12,
  lang,
  digits,
  today,
  name,
  disabled = false,
  ...rest
}: HTMLAttributes<HTMLDivElement> & {
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  /** Years per page. Default `12`. */
  pageSize?: number
  lang?: Lang
  digits?: Lang
  today?: Date
  name?: string
  disabled?: boolean
} = $props()

const settings = useNepaliUI()
// Starting values: read once, on purpose.
let inner = $state<number | null>(untrack(() => defaultValue))
const current = $derived(value === undefined ? inner : value)
const pageOptions = $derived<YearPageOptions>({
  lang: lang ?? settings.lang,
  digits: digits ?? lang ?? settings.digits,
  pageSize,
  ...(min !== undefined ? { min } : {}),
  ...(max !== undefined ? { max } : {}),
  ...(today ? { today } : {}),
})
let start = $state(untrack(() => initialYearPageStart(value ?? defaultValue, pageOptions)))
const page = $derived(yearPickerPage(start, pageOptions))

function pick(key: string | null) {
  const next = key ? Number(key) : null
  onValueChange?.(next)
  if (value === undefined) inner = next
  else value = next
}
</script>

<PeriodPickerFrame
  slot="bs-year-picker"
  {page}
  value={current === null ? null : String(current)}
  {disabled}
  {name}
  onPick={pick}
  onStep={(target) => (start = target)}
  attributes={rest}
/>
