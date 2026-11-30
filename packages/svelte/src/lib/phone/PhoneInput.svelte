<!--
@component
A Nepali phone number field: +977, mobile and landline numbers, Nepali or English digits, and the
operator from the prefix. Bind `value`; `onStatusChange` gets the type, operator, `+977` form and
validity. Without content it renders the prefix, the field, the operator and the hidden input.
-->
<script lang="ts">
import type { Lang, PhoneType } from "@nepali-ui/core"
import {
  type PhoneStatus,
  phoneInput,
  phoneInputSettings,
  phoneStatus,
} from "@nepali-ui/primitives"
import { Part, type PartProps, usePart, usePrimitive } from "@ui-sdk/svelte/primitive"
import { setContext, untrack } from "svelte"
import { useNepaliUI } from "../provider.js"
import { providePhone } from "./context.js"
import PhoneInputField from "./PhoneInputField.svelte"
import PhoneInputHidden from "./PhoneInputHidden.svelte"
import PhoneInputOperator from "./PhoneInputOperator.svelte"
import PhoneInputPrefix from "./PhoneInputPrefix.svelte"

let {
  value = $bindable(),
  defaultValue = "",
  onValueChange,
  onStatusChange,
  allow,
  operators,
  lang,
  name,
  disabled = false,
  readOnly = false,
  required = false,
  children,
  ...rest
}: PartProps<
  "div",
  PhoneStatus & { value: string },
  "value" | "defaultValue" | "disabled" | "readonly" | "required" | "name"
> & {
  value?: string
  defaultValue?: string
  onValueChange?: (value: string) => void
  onStatusChange?: (status: PhoneStatus) => void
  allow?: PhoneType[]
  operators?: Readonly<Record<string, readonly string[]>>
  lang?: Lang
  name?: string
  disabled?: boolean
  readOnly?: boolean
  required?: boolean
} = $props()

const id = $props.id()
const settings = useNepaliUI()
// The starting text: read once, on purpose.
let inner = $state(untrack(() => defaultValue))
const current = $derived(value ?? inner)
const options = () => ({
  value: current,
  allow,
  operators,
  lang: lang ?? settings.lang,
  name,
})
const handle = usePrimitive(phoneInput, () => ({ id, ...options() }))
setContext(phoneInput, handle)
const status = $derived(phoneStatus(phoneInputSettings(options())))

let reported = untrack(() => current)
$effect(() => {
  if (current === reported) return
  reported = current
  onStatusChange?.(status)
})

providePhone({
  get value() {
    return current
  },
  get status() {
    return status
  },
  get disabled() {
    return disabled
  },
  get readOnly() {
    return readOnly
  },
  get required() {
    return required
  },
  setValue(next: string) {
    onValueChange?.(next)
    if (value === undefined) inner = next
    else value = next
  },
})
const root = usePart(handle, "root")
</script>

{#snippet fallback()}
  <PhoneInputPrefix />
  <PhoneInputField />
  <PhoneInputOperator />
  <PhoneInputHidden />
{/snippet}

<Part tag="div" part={root} props={{ ...rest, children: children ?? fallback }} />
