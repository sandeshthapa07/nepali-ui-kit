<!--
@component
Groups one field's label and control, for layout. `data-field` names the field.
-->
<script lang="ts">
import type { AddressFieldName } from "@nepali-ui/primitives"
import type { PartProps } from "@ui-sdk/svelte/primitive"
import Plain from "../internal/Plain.svelte"
import { useAddress } from "./context.js"

type State = { field: AddressFieldName }

let { field, ...rest }: PartProps<"div", State> & { field: AddressFieldName } = $props()
useAddress("AddressField")
</script>

<Plain tag="div" slot="address-field" state={{ field }} attrs={{ "data-field": field }} props={rest} />
