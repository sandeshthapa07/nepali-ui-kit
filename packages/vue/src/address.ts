import type { Lang } from "@nepali-ui/core"
import {
  type Address,
  type District,
  EMPTY_ADDRESS,
  type LocalLevel,
  type LocalLevelSource,
  type Province,
} from "@nepali-ui/data"
import {
  ADDRESS_FIELD_KEYS,
  ADDRESS_LABELS,
  type AddressFieldName,
  type AddressFilter,
  type AddressLabels,
  addressChoices,
  patchAddress,
  readPostalCode,
  readWard,
  SHIPPING_BILLING_LABELS,
  type ShippingBillingValue,
  wardOptions,
  withSameAsShipping,
  withShipping,
} from "@nepali-ui/primitives"
import { Input } from "@ui-sdk/vue/input"
import {
  computed,
  defineComponent,
  h,
  type InjectionKey,
  inject,
  type PropType,
  provide,
  ref,
  type Slot,
  type SlotsType,
  shallowRef,
  useId,
  watch,
} from "vue"
import { useNepaliUI } from "./provider"

type AddressContext = {
  readonly value: Address
  set: (patch: Partial<Address>) => void
  readonly labels: AddressLabels
  readonly lang: Lang
  ids: Record<AddressFieldName, string>
  fieldName: (field: AddressFieldName) => string | undefined
  readonly provinces: readonly Province[]
  readonly districts: District[]
  readonly levels: readonly LocalLevel[] | null
  readonly loading: boolean
  readonly hasSource: boolean
  readonly disabled: boolean
  readonly readOnly: boolean
}

const AddressKey: InjectionKey<AddressContext> = Symbol("address-fields")

function useAddress(part: string): AddressContext {
  const context = inject(AddressKey, null)
  if (!context) throw new Error(`${part} must be used inside <AddressFields>.`)
  return context
}

const slotContent = (slot: Slot | undefined, scope: Record<string, unknown>) =>
  slot ? slot(scope) : undefined

const fieldProp = { type: String as PropType<AddressFieldName>, required: true } as const

/**
 * Province → District → Municipality → Ward, then tole, landmark and postal code. Choosing a level
 * clears the ones below it. Supports `v-model:value`. Without content it renders every field with
 * its label; its default slot receives `{ state }` with `value` and `loading`.
 */
export const AddressFields = defineComponent({
  name: "AddressFields",
  inheritAttrs: false,
  props: {
    value: { type: Object as PropType<Address>, default: undefined },
    defaultValue: { type: Object as PropType<Partial<Address>>, default: undefined },
    /** Prefixes the submitted field names: `shipping` gives `shipping.provinceId` and the rest. */
    name: { type: String, default: undefined },
    /** Script of names and labels. Default: the provider's. */
    lang: { type: String as PropType<Lang>, default: undefined },
    /** Overrides for the field labels and the select placeholder. */
    labels: { type: Object as PropType<Partial<AddressLabels>>, default: undefined },
    /**
     * Municipality data for a district, at once or as a Promise. Without it the municipality is a
     * text field and the ward a number field.
     */
    localLevels: { type: Function as PropType<LocalLevelSource>, default: undefined },
    /** Limit the choices, such as a shop that only delivers in Bagmati: `{ provinces: [3] }`. */
    filter: { type: Object as PropType<AddressFilter>, default: undefined },
    disabled: { type: Boolean, default: false },
    readOnly: { type: Boolean, default: false },
  },
  emits: ["value-change", "update:value"],
  setup(props, { emit, slots, attrs }) {
    const settings = useNepaliUI()
    const inner = ref<Address>({ ...EMPTY_ADDRESS, ...props.defaultValue })
    const current = () => props.value ?? inner.value
    // The latest value, ahead of a parent's re-render when two edits come at once.
    let latest = current()
    watch(current, (value) => (latest = value), { flush: "sync" })
    const set = (patch: Partial<Address>) => {
      const next = patchAddress(latest, patch, { localLevels: !!props.localLevels })
      latest = next
      emit("value-change", next)
      emit("update:value", next)
      if (props.value === undefined) inner.value = next
    }

    // Municipalities load per district from the source, when there is one.
    const levels = shallowRef<readonly LocalLevel[] | null>(null)
    const loading = ref(false)
    watch(
      () => [props.localLevels, current().districtId] as const,
      ([source, districtId], _, onCleanup) => {
        if (!source || !districtId) {
          levels.value = null
          return
        }
        let live = true
        onCleanup(() => {
          live = false
        })
        const result = source(districtId)
        if (!(result instanceof Promise)) {
          levels.value = result
          return
        }
        loading.value = true
        result
          .then(
            (loaded) => {
              if (live) levels.value = loaded
            },
            () => {
              if (live) levels.value = []
            },
          )
          .finally(() => {
            if (live) loading.value = false
          })
      },
      { immediate: true },
    )

    const base = useId()
    const ids = Object.fromEntries(
      (Object.keys(ADDRESS_FIELD_KEYS) as AddressFieldName[]).map((field) => [
        field,
        `${base}-${field}`,
      ]),
    ) as Record<AddressFieldName, string>
    const lang = () => props.lang ?? settings.lang
    const choices = computed(() =>
      addressChoices({ provinceId: current().provinceId }, props.filter ?? {}),
    )

    const context: AddressContext = {
      get value() {
        return current()
      },
      set,
      get labels() {
        return { ...ADDRESS_LABELS[lang()], ...props.labels }
      },
      get lang() {
        return lang()
      },
      ids,
      fieldName: (field) => (props.name ? `${props.name}.${ADDRESS_FIELD_KEYS[field]}` : undefined),
      get provinces() {
        return choices.value.provinces
      },
      get districts() {
        return choices.value.districts
      },
      get levels() {
        return levels.value
      },
      get loading() {
        return loading.value
      },
      get hasSource() {
        return !!props.localLevels
      },
      get disabled() {
        return props.disabled
      },
      get readOnly() {
        return props.readOnly
      },
    }
    provide(AddressKey, context)

    const row = (field: AddressFieldName, control: unknown) =>
      h(AddressField, { field }, () => [h(AddressLabel, { field }), h(control as never)])

    return () =>
      h(
        "div",
        {
          lang: lang(),
          ...attrs,
          "data-slot": "address-fields",
          "data-loading": loading.value ? "" : undefined,
        },
        slotContent(slots.default, { state: { value: current(), loading: loading.value } }) ?? [
          row("province", AddressProvince),
          row("district", AddressDistrict),
          row("municipality", AddressMunicipality),
          row("ward", AddressWard),
          row("tole", AddressTole),
          row("landmark", AddressLandmark),
        ],
      )
  },
})

/** Groups one field's label and control, for layout. `data-field` names the field. */
export const AddressField = defineComponent({
  name: "AddressField",
  inheritAttrs: false,
  props: { field: fieldProp },
  setup(props, { slots, attrs }) {
    useAddress("AddressField")
    return () =>
      h(
        "div",
        { ...attrs, "data-slot": "address-field", "data-field": props.field },
        slotContent(slots.default, { state: { field: props.field } }),
      )
  },
})

/** A field's label, in the address's language unless its default slot is given. */
export const AddressLabel = defineComponent({
  name: "AddressLabel",
  inheritAttrs: false,
  props: { field: fieldProp },
  setup(props, { slots, attrs }) {
    const address = useAddress("AddressLabel")
    return () =>
      h(
        "label",
        {
          for: address.ids[props.field],
          ...attrs,
          "data-slot": "address-label",
          "data-field": props.field,
        },
        slotContent(slots.default, { state: { field: props.field } }) ??
          address.labels[props.field],
      )
  },
})

type Option = { value: string; label: string }

/** A native select for one field. Its default slot, given `{ state }`, replaces the options. */
function renderSelect(
  address: AddressContext,
  field: AddressFieldName,
  value: string,
  options: Option[],
  onPick: (value: string) => void,
  emptyDisabled: boolean,
  attrs: Record<string, unknown>,
  slot: Slot | undefined,
) {
  const onChange = attrs.onChange as ((event: Event) => void) | undefined
  const state = { field, value, options, empty: options.length === 0 }
  return h(
    "select",
    {
      id: address.ids[field],
      name: address.fieldName(field),
      "aria-label": address.labels[field],
      ...attrs,
      value,
      disabled: address.disabled || emptyDisabled || undefined,
      "data-slot": `address-${field === "postalCode" ? "postal-code" : field}`,
      "data-field": field,
      "data-empty": options.length === 0 ? "" : undefined,
      onChange: (event: Event) => {
        onChange?.(event)
        const select = event.target as HTMLSelectElement
        if (event.defaultPrevented || address.readOnly) {
          select.value = value
          return
        }
        onPick(select.value)
      },
    },
    slotContent(slot, { state }) ?? [
      h("option", { key: "", value: "" }, address.labels.choose),
      ...options.map((option) =>
        h("option", { key: option.value, value: option.value }, option.label),
      ),
    ],
  )
}

/** A text field for one field, a ui-sdk `Input`. */
function renderText(
  address: AddressContext,
  field: AddressFieldName,
  value: string,
  onText: (text: string) => void,
  defaults: Record<string, unknown>,
  attrs: Record<string, unknown>,
) {
  return h(Input, {
    id: address.ids[field],
    name: address.fieldName(field),
    disabled: address.disabled,
    readOnly: address.readOnly,
    "data-field": field,
    "data-address-text": "",
    ...defaults,
    ...attrs,
    value,
    onValueChange: onText,
  })
}

const selectSlots = Object as SlotsType<{
  default?: (scope: {
    state: { field: AddressFieldName; value: string; options: Option[] }
  }) => unknown
}>

/** The province, a native select of the seven provinces (or `filter.provinces`). */
export const AddressProvince = defineComponent({
  name: "AddressProvince",
  inheritAttrs: false,
  slots: selectSlots,
  setup(_, { slots, attrs }) {
    const address = useAddress("AddressProvince")
    return () =>
      renderSelect(
        address,
        "province",
        address.value.provinceId === null ? "" : String(address.value.provinceId),
        address.provinces.map((province) => ({
          value: String(province.id),
          label: province.name[address.lang],
        })),
        (picked) => address.set({ provinceId: picked ? Number(picked) : null }),
        false,
        attrs,
        slots.default as Slot | undefined,
      )
  },
})

/** The district, a native select of the chosen province's districts. Disabled until one is chosen. */
export const AddressDistrict = defineComponent({
  name: "AddressDistrict",
  inheritAttrs: false,
  slots: selectSlots,
  setup(_, { slots, attrs }) {
    const address = useAddress("AddressDistrict")
    return () =>
      renderSelect(
        address,
        "district",
        address.value.districtId ?? "",
        address.districts.map((district) => ({
          value: district.id,
          label: district.name[address.lang],
        })),
        (picked) => address.set({ districtId: picked || null }),
        address.districts.length === 0,
        attrs,
        slots.default as Slot | undefined,
      )
  },
})

/**
 * The municipality: a select of the district's local levels when `localLevels` gives data, else a
 * text field. Pass `as-text` to always type it.
 */
export const AddressMunicipality = defineComponent({
  name: "AddressMunicipality",
  inheritAttrs: false,
  props: { asText: { type: Boolean, default: false } },
  slots: selectSlots,
  setup(props, { slots, attrs }) {
    const address = useAddress("AddressMunicipality")
    return () => {
      if (!address.hasSource || props.asText) {
        return renderText(
          address,
          "municipality",
          address.value.municipality,
          (municipality) => address.set({ municipality }),
          { autocomplete: "address-level2" },
          attrs,
        )
      }
      const levels = address.levels ?? []
      return renderSelect(
        address,
        "municipality",
        address.value.municipality,
        levels.map((level) => ({ value: level.id, label: level.name[address.lang] })),
        (municipality) => address.set({ municipality }),
        levels.length === 0,
        attrs,
        slots.default as Slot | undefined,
      )
    }
  },
})

/** The ward: a select of the municipality's wards when known, else a number field. */
export const AddressWard = defineComponent({
  name: "AddressWard",
  inheritAttrs: false,
  slots: selectSlots,
  setup(_, { slots, attrs }) {
    const address = useAddress("AddressWard")
    return () => {
      const level = address.levels?.find((item) => item.id === address.value.municipality)
      const value = address.value.ward === null ? "" : String(address.value.ward)
      if (!level) {
        return renderText(
          address,
          "ward",
          value,
          (text) => address.set({ ward: readWard(text) }),
          { inputmode: "numeric" },
          attrs,
        )
      }
      return renderSelect(
        address,
        "ward",
        value,
        wardOptions(level, address.lang),
        (picked) => address.set({ ward: picked ? Number(picked) : null }),
        false,
        attrs,
        slots.default as Slot | undefined,
      )
    }
  },
})

function textPart(
  name: string,
  field: "tole" | "landmark" | "postalCode",
  defaults: Record<string, unknown>,
  read: (text: string) => string = (text) => text,
) {
  return defineComponent({
    name,
    inheritAttrs: false,
    setup(_, { attrs }) {
      const address = useAddress(name)
      return () =>
        renderText(
          address,
          field,
          address.value[field],
          (text) => address.set({ [field]: read(text) }),
          defaults,
          attrs,
        )
    },
  })
}

/** Tole, street or house: a text field. */
export const AddressTole = textPart("AddressTole", "tole", { autocomplete: "address-line1" })
/** A nearby landmark, which deliveries in Nepal often rely on: a text field. */
export const AddressLandmark = textPart("AddressLandmark", "landmark", {
  autocomplete: "address-line2",
})
/** The postal code: a five-digit text field. Not in the default layout; add it where you want it. */
export const AddressPostalCode = textPart(
  "AddressPostalCode",
  "postalCode",
  { inputmode: "numeric", autocomplete: "postal-code" },
  readPostalCode,
)

// Shipping and billing

export const EMPTY_SHIPPING_BILLING: Readonly<ShippingBillingValue> = {
  shipping: { ...EMPTY_ADDRESS },
  billing: { ...EMPTY_ADDRESS },
  sameAsShipping: true,
}

type ShippingBillingLabels = { shipping: string; billing: string; same: string }

type ShippingBillingContext = {
  readonly value: ShippingBillingValue
  setShipping: (shipping: Address) => void
  setBilling: (billing: Address) => void
  setSame: (same: boolean) => void
  readonly name: string | undefined
  readonly lang: Lang
  readonly labels: ShippingBillingLabels
  readonly shared: Record<string, unknown>
  readonly disabled: boolean
}

const ShippingBillingKey: InjectionKey<ShippingBillingContext> = Symbol("shipping-billing")

function useShippingBilling(part: string): ShippingBillingContext {
  const context = inject(ShippingBillingKey, null)
  if (!context) throw new Error(`${part} must be used inside <ShippingBillingAddress>.`)
  return context
}

/**
 * A shipping address, a "billing is the same" checkbox, and a billing address that appears when
 * it's unchecked. Supports `v-model:value`. Without content it renders those three in order.
 */
export const ShippingBillingAddress = defineComponent({
  name: "ShippingBillingAddress",
  inheritAttrs: false,
  props: {
    value: { type: Object as PropType<ShippingBillingValue>, default: undefined },
    defaultValue: { type: Object as PropType<Partial<ShippingBillingValue>>, default: undefined },
    /** Prefixes the submitted names: `checkout` gives `checkout.shipping.provinceId`… */
    name: { type: String, default: undefined },
    lang: { type: String as PropType<Lang>, default: undefined },
    labels: { type: Object as PropType<Partial<ShippingBillingLabels>>, default: undefined },
    localLevels: { type: Function as PropType<LocalLevelSource>, default: undefined },
    filter: { type: Object as PropType<AddressFilter>, default: undefined },
    disabled: { type: Boolean, default: undefined },
    readOnly: { type: Boolean, default: undefined },
  },
  emits: ["value-change", "update:value"],
  setup(props, { emit, slots, attrs }) {
    const settings = useNepaliUI()
    const inner = ref<ShippingBillingValue>({ ...EMPTY_SHIPPING_BILLING, ...props.defaultValue })
    const current = () => props.value ?? inner.value
    let latest = current()
    watch(current, (value) => (latest = value), { flush: "sync" })
    const update = (next: ShippingBillingValue) => {
      latest = next
      emit("value-change", next)
      emit("update:value", next)
      if (props.value === undefined) inner.value = next
    }
    const lang = () => props.lang ?? settings.lang
    const context: ShippingBillingContext = {
      get value() {
        return current()
      },
      setShipping: (shipping) => update(withShipping(latest, shipping)),
      setBilling: (billing) => update({ ...latest, billing }),
      setSame: (same) => update(withSameAsShipping(latest, same, EMPTY_ADDRESS)),
      get name() {
        return props.name
      },
      get lang() {
        return lang()
      },
      get labels() {
        return { ...SHIPPING_BILLING_LABELS[lang()], ...props.labels }
      },
      get shared() {
        const shared: Record<string, unknown> = {}
        if (props.localLevels) shared.localLevels = props.localLevels
        if (props.filter) shared.filter = props.filter
        if (props.disabled !== undefined) shared.disabled = props.disabled
        if (props.readOnly !== undefined) shared.readOnly = props.readOnly
        return shared
      },
      get disabled() {
        return !!props.disabled
      },
    }
    provide(ShippingBillingKey, context)
    return () => {
      const value = current()
      return h(
        "div",
        {
          ...attrs,
          "data-slot": "shipping-billing-address",
          "data-same": value.sameAsShipping ? "" : undefined,
        },
        slotContent(slots.default, { state: value }) ?? [
          h(ShippingAddress),
          h(SameAsShipping),
          h(BillingAddress),
        ],
      )
    }
  },
})

const sectionProps = {
  /** The legend's text, or `null` for none. Default: "Shipping address" or "Billing address". */
  legend: { type: String as PropType<string | null>, default: undefined },
} as const

function section(kind: "shipping" | "billing") {
  const name = kind === "shipping" ? "ShippingAddress" : "BillingAddress"
  return defineComponent({
    name,
    inheritAttrs: false,
    props: sectionProps,
    slots: Object as SlotsType<{ legend?: (scope: { label: string }) => unknown }>,
    setup(props, { slots, attrs }) {
      const context = useShippingBilling(name)
      return () => {
        if (kind === "billing" && context.value.sameAsShipping) return null
        const label = context.labels[kind]
        return h("fieldset", { "data-slot": `${kind}-address`, disabled: context.disabled }, [
          props.legend === null
            ? null
            : h(
                "legend",
                { "data-slot": "address-legend" },
                slotContent(slots.legend as Slot | undefined, { label }) ?? props.legend ?? label,
              ),
          h(AddressFields, {
            lang: context.lang,
            ...context.shared,
            ...attrs,
            name: context.name ? `${context.name}.${kind}` : kind,
            value: context.value[kind],
            "onUpdate:value": kind === "shipping" ? context.setShipping : context.setBilling,
          }),
        ])
      }
    },
  })
}

/**
 * The shipping address: a fieldset with a legend and `AddressFields`, which takes its attrs. The
 * `legend` slot, given `{ label }`, replaces the legend's text.
 */
export const ShippingAddress = section("shipping")
/** The billing address. Renders nothing while "same as shipping" is on. */
export const BillingAddress = section("billing")

/** The "billing address is the same" checkbox, with its label unless its slot is given `{ checked }`. */
export const SameAsShipping = defineComponent({
  name: "SameAsShipping",
  inheritAttrs: false,
  setup(_, { slots, attrs }) {
    const context = useShippingBilling("SameAsShipping")
    return () => {
      const checked = context.value.sameAsShipping
      return h(
        "label",
        { ...attrs, "data-slot": "same-as-shipping", "data-checked": checked ? "" : undefined },
        [
          h("input", {
            type: "checkbox",
            "data-slot": "same-as-shipping-checkbox",
            name: context.name ? `${context.name}.sameAsShipping` : "sameAsShipping",
            checked,
            disabled: context.disabled,
            onChange: (event: Event) => context.setSame((event.target as HTMLInputElement).checked),
          }),
          slotContent(slots.default, { checked }) ?? context.labels.same,
        ],
      )
    }
  },
})
