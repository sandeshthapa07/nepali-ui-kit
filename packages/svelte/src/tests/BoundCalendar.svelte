<script lang="ts">
import type { BsDateRange } from "@nepali-ui/primitives"
import { BsCalendar } from "../lib/index.js"

let {
  today,
  mode = "single",
  onPicked,
}: { today: Date; mode?: "single" | "range"; onPicked: (value: unknown) => void } = $props()
let value = $state<Date | null>(null)
let range = $state<BsDateRange | null>(null)

$effect(() => {
  if (value) onPicked(value)
})
$effect(() => {
  if (range) onPicked(range)
})
</script>

<BsCalendar lang="en" {mode} {today} defaultMonth="2082-01" bind:value bind:range />
