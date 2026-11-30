<!--
@component
Picks a Nepali fiscal year (Shrawan to Asar), such as आ.व. २०८२/८३, from pages of twelve. Bind
`value` with the BS year it starts in: `2082` is FY 2082/83. Submits that year under `name`.
-->
<script lang="ts">
import type { Lang } from "@nepali-ui/core"
import {
  type FiscalYearPageOptions,
  fiscalYearPickerPage,
  initialFiscalPageStart,
} from "@nepali-ui/primitives"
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
  style = "short",
  showPrefix = false,
  startMonth,
  lang,
  digits,
  today,
  name,
  disabled = false,
  ...rest
}: Omit<HTMLAttributes<HTMLDivElement>, "style"> & {
  value?: number | null
  defaultValue?: number | null
  onValueChange?: (value: number | null) => void
  min?: number
  max?: number
  /** Years per page. Default `12`. */
  pageSize?: number
  /** How each year is written. Default `"short"` (२०८२/८३). */
  style?: "short" | "padded" | "full"
  /** Adds आ.व. or FY before each year. Default `false`. */
  showPrefix?: boolean
  /** BS month a fiscal year starts in. Default 4, Shrawan. */
  startMonth?: number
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
const pageOptions = $derived<FiscalYearPageOptions>({
  lang: lang ?? settings.lang,
  digits: digits ?? lang ?? settings.digits,
  pageSize,
  style,
  showPrefix,
  ...(startMonth ? { startMonth } : {}),
  ...(min !== undefined ? { min } : {}),
  ...(max !== undefined ? { max } : {}),
  ...(today ? { today } : {}),
})
let start = $state(untrack(() => initialFiscalPageStart(value ?? defaultValue, pageOptions)))
const page = $derived(fiscalYearPickerPage(start, pageOptions))

function pick(key: string | null) {
  const next = key ? Number(key) : null
  onValueChange?.(next)
  if (value === undefined) inner = next
  else value = next
}
</script>

<PeriodPickerFrame
  slot="fiscal-year-picker"
  {page}
  value={current === null ? null : String(current)}
  {disabled}
  {name}
  onPick={pick}
  onStep={(target) => (start = target)}
  attributes={rest}
/>
