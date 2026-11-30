<!--
@component
Province → District → Municipality → Ward, then tole and landmark. Choosing a level clears the ones
below it. Bind `value`, an `Address`. Without content it renders every field with its label; give
`localLevels` to choose the municipality and ward from data.
-->
<script lang="ts">
import type { Lang } from "@nepali-ui/core"
import {
  type Address,
  EMPTY_ADDRESS,
  type LocalLevel,
  type LocalLevelSource,
} from "@nepali-ui/data"
import {
  ADDRESS_FIELD_KEYS,
  ADDRESS_LABELS,
  type AddressFieldName,
  type AddressFilter,
  type AddressLabels,
  addressChoices,
  patchAddress,
} from "@nepali-ui/primitives"
import type { PartProps } from "@ui-sdk/svelte/primitive"
import { untrack } from "svelte"
import Plain from "../internal/Plain.svelte"
import { useNepaliUI } from "../provider.js"
import AddressDistrict from "./AddressDistrict.svelte"
import AddressField from "./AddressField.svelte"
import AddressLabel from "./AddressLabel.svelte"
import AddressLandmark from "./AddressLandmark.svelte"
import AddressMunicipality from "./AddressMunicipality.svelte"
import AddressProvince from "./AddressProvince.svelte"
import AddressTole from "./AddressTole.svelte"
import AddressWard from "./AddressWard.svelte"
import { provideAddress } from "./context.js"

type State = { value: Address; loading: boolean }

let {
  value = $bindable(),
  defaultValue,
  onValueChange,
  name,
  lang,
  labels,
  localLevels,
  filter,
  disabled = false,
  readOnly = false,
  children,
  ...rest
}: PartProps<
  "div",
  State,
  "value" | "defaultValue" | "name" | "lang" | "disabled" | "readonly" | "filter"
> & {
  /** The address. Bind it to control the fields. */
  value?: Address
  defaultValue?: Partial<Address>
  onValueChange?: (value: Address) => void
  /** Prefixes the submitted field names: `shipping` gives `shipping.provinceId` and the rest. */
  name?: string
  /** Script of names and labels. Default: the provider's. */
  lang?: Lang
  /** Overrides for the field labels and the select placeholder. */
  labels?: Partial<AddressLabels>
  /**
   * Municipality data for a district, at once or as a Promise. Without it the municipality is a
   * text field and the ward a number field.
   */
  localLevels?: LocalLevelSource
  /** Limit the choices, such as a shop that only delivers in Bagmati: `{ provinces: [3] }`. */
  filter?: AddressFilter
  disabled?: boolean
  readOnly?: boolean
} = $props()

const settings = useNepaliUI()
const id = $props.id()
const language = $derived(lang ?? settings.lang)
// The starting address: read once, on purpose.
let inner = $state.raw<Address>(untrack(() => ({ ...EMPTY_ADDRESS, ...defaultValue })))
const current = $derived(value ?? inner)
const districtId = $derived(current.districtId)
const choices = $derived(addressChoices(current, filter))
const mergedLabels = $derived<AddressLabels>({ ...ADDRESS_LABELS[language], ...labels })
const ids = Object.fromEntries(
  (Object.keys(ADDRESS_FIELD_KEYS) as AddressFieldName[]).map((field) => [field, `${id}-${field}`]),
) as Record<AddressFieldName, string>

// Municipalities load per district from the source, when there is one.
let levels = $state.raw<readonly LocalLevel[] | null>(null)
let loading = $state(false)
$effect(() => {
  const source = localLevels
  const district = districtId
  if (!source || !district) {
    levels = null
    return
  }
  let live = true
  const result = source(district)
  if (!(result instanceof Promise)) {
    levels = result
    return
  }
  loading = true
  result.then(
    (loaded) => {
      if (live) levels = loaded
    },
    () => {
      if (live) levels = []
    },
  )
  result.finally(() => {
    if (live) loading = false
  })
  return () => {
    live = false
  }
})

provideAddress({
  get value() {
    return current
  },
  set(patch) {
    const next = patchAddress(current, patch, { localLevels: !!localLevels })
    onValueChange?.(next)
    if (value === undefined) inner = next
    else value = next
  },
  get labels() {
    return mergedLabels
  },
  get lang() {
    return language
  },
  ids,
  fieldName: (field) => (name ? `${name}.${ADDRESS_FIELD_KEYS[field]}` : undefined),
  get provinces() {
    return choices.provinces
  },
  get districts() {
    return choices.districts
  },
  get levels() {
    return levels
  },
  get loading() {
    return loading
  },
  get hasSource() {
    return !!localLevels
  },
  get disabled() {
    return disabled
  },
  get readOnly() {
    return readOnly
  },
})
</script>

{#snippet fallback()}
  <AddressField field="province">
    <AddressLabel field="province" />
    <AddressProvince />
  </AddressField>
  <AddressField field="district">
    <AddressLabel field="district" />
    <AddressDistrict />
  </AddressField>
  <AddressField field="municipality">
    <AddressLabel field="municipality" />
    <AddressMunicipality />
  </AddressField>
  <AddressField field="ward">
    <AddressLabel field="ward" />
    <AddressWard />
  </AddressField>
  <AddressField field="tole">
    <AddressLabel field="tole" />
    <AddressTole />
  </AddressField>
  <AddressField field="landmark">
    <AddressLabel field="landmark" />
    <AddressLandmark />
  </AddressField>
{/snippet}

<Plain
  tag="div"
  slot="address-fields"
  state={{ value: current, loading }}
  attrs={{ "data-loading": loading ? "" : undefined, lang: language }}
  props={{ ...rest, children: children ?? fallback }}
/>
