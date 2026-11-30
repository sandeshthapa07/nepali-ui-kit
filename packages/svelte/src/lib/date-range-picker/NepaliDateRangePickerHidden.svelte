<!--
@component
Hidden inputs for the ends, as AD `"YYYY-MM-DD"`, under the picker's `startName` and `endName`.
-->
<script lang="ts">
import { toIsoDate } from "@nepali-ui/core"
import { useRange } from "./context.js"

const picker = useRange("NepaliDateRangePickerHidden")
</script>

{#if picker.startName}
  <input
    type="hidden"
    name={picker.startName}
    value={picker.range ? toIsoDate(picker.range.from) : ""}
  />
{/if}
{#if picker.endName}
  <input type="hidden" name={picker.endName} value={picker.range ? toIsoDate(picker.range.to) : ""} />
{/if}
