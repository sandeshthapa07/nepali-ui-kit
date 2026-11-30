"use client"

import type { Lang } from "@nepali-ui/core"
import {
  type Address,
  type District,
  EMPTY_ADDRESS,
  getDistricts,
  type LocalLevel,
  type LocalLevelSource,
  PROVINCES,
} from "@nepali-ui/data"
import { Input } from "@ui-sdk/react/input"
import type { PartProps } from "@ui-sdk/react/primitive"
import * as React from "react"
import { Part, useControllable } from "../internal"
import { useNepaliUI } from "../provider"

export type AddressFieldName =
  | "province"
  | "district"
  | "municipality"
  | "ward"
  | "tole"
  | "landmark"
  | "postalCode"

export type AddressLabels = Record<AddressFieldName, string> & { choose: string }

export const ADDRESS_LABELS: Readonly<Record<Lang, AddressLabels>> = {
  ne: {
    province: "प्रदेश",
    district: "जिल्ला",
    municipality: "नगरपालिका / गाउँपालिका",
    ward: "वडा नं.",
    tole: "टोल / सडक",
    landmark: "नजिकको चिनारी",
    postalCode: "हुलाक कोड",
    choose: "छान्नुहोस्",
  },
  en: {
    province: "Province",
    district: "District",
    municipality: "Municipality / Rural municipality",
    ward: "Ward no.",
    tole: "Tole / Street",
    landmark: "Landmark",
    postalCode: "Postal code",
    choose: "Select…",
  },
}

/** Field names the form submits, under `name`: `shipping.provinceId`, `shipping.ward`… */
const FIELD_KEYS: Record<AddressFieldName, keyof Address> = {
  province: "provinceId",
  district: "districtId",
  municipality: "municipality",
  ward: "ward",
  tole: "tole",
  landmark: "landmark",
  postalCode: "postalCode",
}

type AddressContextValue = {
  value: Address
  set: (patch: Partial<Address>) => void
  labels: AddressLabels
  lang: Lang
  ids: Record<AddressFieldName, string>
  fieldName: (field: AddressFieldName) => string | undefined
  provinces: typeof PROVINCES
  districts: District[]
  levels: readonly LocalLevel[] | null
  loading: boolean
  hasSource: boolean
  disabled: boolean
  readOnly: boolean
}

const AddressContext = React.createContext<AddressContextValue | null>(null)

function useAddress(part: string): AddressContextValue {
  const context = React.useContext(AddressContext)
  if (!context) throw new Error(`${part} must be used inside <AddressFields>.`)
  return context
}

export type AddressFieldsProps = Omit<
  PartProps<"div", { value: Address; loading: boolean }>,
  "defaultValue" | "onChange"
> & {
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
  filter?: { provinces?: readonly number[]; districts?: readonly string[] }
  disabled?: boolean
  readOnly?: boolean
}

/**
 * Province → District → Municipality → Ward, then tole, landmark and postal code. Choosing a level
 * clears the ones below it. Without children it renders every field with its label.
 *
 * ```tsx
 * <AddressFields name="shipping" filter={{ provinces: [3] }} onValueChange={setAddress} />
 * ```
 */
export function AddressFields({
  value: valueProp,
  defaultValue,
  onValueChange,
  name,
  lang: langProp,
  labels: labelsProp,
  localLevels,
  filter,
  disabled = false,
  readOnly = false,
  children,
  ...props
}: AddressFieldsProps) {
  const settings = useNepaliUI()
  const lang = langProp ?? settings.lang
  const [value, setValue] = useControllable(
    valueProp,
    { ...EMPTY_ADDRESS, ...defaultValue },
    onValueChange,
  )
  const valueRef = React.useRef(value)
  valueRef.current = value

  const set = React.useCallback(
    (patch: Partial<Address>) => {
      const next = { ...valueRef.current, ...patch }
      if ("provinceId" in patch && patch.provinceId !== valueRef.current.provinceId) {
        Object.assign(next, { districtId: null, municipality: "", ward: null })
      } else if ("districtId" in patch && patch.districtId !== valueRef.current.districtId) {
        Object.assign(next, { municipality: "", ward: null })
      } else if (
        "municipality" in patch &&
        patch.municipality !== valueRef.current.municipality &&
        localLevels
      ) {
        next.ward = null
      }
      valueRef.current = next
      setValue(next)
    },
    [setValue, localLevels],
  )

  // Municipalities load per district from the source, when there is one.
  const [levels, setLevels] = React.useState<readonly LocalLevel[] | null>(null)
  const [loading, setLoading] = React.useState(false)
  React.useEffect(() => {
    if (!localLevels || !value.districtId) {
      setLevels(null)
      return
    }
    let live = true
    const result = localLevels(value.districtId)
    if (Array.isArray(result) || !(result instanceof Promise)) {
      setLevels(result as readonly LocalLevel[])
      return
    }
    setLoading(true)
    result.then(
      (loaded) => {
        if (live) setLevels(loaded)
      },
      () => {
        if (live) setLevels([])
      },
    )
    result.finally(() => live && setLoading(false))
    return () => {
      live = false
    }
  }, [localLevels, value.districtId])

  const base = React.useId()
  const ids = Object.fromEntries(
    (Object.keys(FIELD_KEYS) as AddressFieldName[]).map((field) => [field, `${base}-${field}`]),
  ) as Record<AddressFieldName, string>

  const allowedProvinces = filter?.provinces
  const allowedDistricts = filter?.districts
  const context: AddressContextValue = {
    value,
    set,
    labels: { ...ADDRESS_LABELS[lang], ...labelsProp },
    lang,
    ids,
    fieldName: (field) => (name ? `${name}.${FIELD_KEYS[field]}` : undefined),
    provinces: allowedProvinces
      ? PROVINCES.filter((province) => allowedProvinces.includes(province.id))
      : PROVINCES,
    districts:
      value.provinceId === null
        ? []
        : getDistricts(value.provinceId).filter(
            (district) => !allowedDistricts || allowedDistricts.includes(district.id),
          ),
    levels,
    loading,
    hasSource: !!localLevels,
    disabled,
    readOnly,
  }

  const content =
    children === undefined ? (
      <>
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
      </>
    ) : (
      children
    )

  return (
    <AddressContext.Provider value={context}>
      {Part({
        tag: "div",
        slot: "address-fields",
        state: { value, loading },
        attrs: { "data-loading": loading ? "" : undefined, lang },
        props: { ...props, children: content },
      })}
    </AddressContext.Provider>
  )
}

/** Groups one field's label and control, for layout. `data-field` names the field. */
export function AddressField({
  field,
  ...props
}: PartProps<"div", { field: AddressFieldName }> & { field: AddressFieldName }) {
  useAddress("AddressField")
  return Part({
    tag: "div",
    slot: "address-field",
    state: { field },
    attrs: { "data-field": field },
    props,
  })
}

/** A field's label, in the address's language unless it has children. */
export function AddressLabel({
  field,
  children,
  ...props
}: PartProps<"label", { field: AddressFieldName }> & { field: AddressFieldName }) {
  const address = useAddress("AddressLabel")
  return Part({
    tag: "label",
    slot: "address-label",
    state: { field },
    attrs: { htmlFor: address.ids[field], "data-field": field },
    props: { ...props, children: children ?? address.labels[field] },
  })
}

type Option = { value: string; label: string }
type SelectState = { field: AddressFieldName; value: string; options: Option[]; empty: boolean }

function AddressSelect({
  address,
  field,
  value,
  options,
  onPick,
  emptyDisabled,
  props,
}: {
  address: AddressContextValue
  field: AddressFieldName
  value: string
  options: Option[]
  onPick: (value: string) => void
  emptyDisabled: boolean
  props: PartProps<"select", SelectState>
}) {
  const { onChange, children, ...rest } = props as PartProps<"select", SelectState> & {
    onChange?: React.ChangeEventHandler<HTMLSelectElement>
  }
  const state: SelectState = { field, value, options, empty: options.length === 0 }
  return Part({
    tag: "select",
    slot: `address-${field === "postalCode" ? "postal-code" : field}`,
    state,
    attrs: {
      id: address.ids[field],
      name: address.fieldName(field),
      value,
      disabled: address.disabled || emptyDisabled || undefined,
      "aria-label": address.labels[field],
      "data-field": field,
      "data-empty": options.length === 0 ? "" : undefined,
      onChange: (event: React.ChangeEvent<HTMLSelectElement>) => {
        onChange?.(event)
        if (!event.defaultPrevented && !address.readOnly) onPick(event.target.value)
      },
    },
    props: {
      ...rest,
      children:
        children ??
        [
          <option key="" value="">
            {address.labels.choose}
          </option>,
        ].concat(
          options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          )),
        ),
    },
  })
}

/** The province, a native select of the seven provinces (or `filter.provinces`). */
export function AddressProvince(props: PartProps<"select", SelectState>) {
  const address = useAddress("AddressProvince")
  return AddressSelect({
    address,
    field: "province",
    value: address.value.provinceId === null ? "" : String(address.value.provinceId),
    options: address.provinces.map((province) => ({
      value: String(province.id),
      label: province.name[address.lang],
    })),
    onPick: (picked) => address.set({ provinceId: picked ? Number(picked) : null }),
    emptyDisabled: false,
    props,
  })
}

/** The district, a native select of the chosen province's districts. Disabled until one is chosen. */
export function AddressDistrict(props: PartProps<"select", SelectState>) {
  const address = useAddress("AddressDistrict")
  return AddressSelect({
    address,
    field: "district",
    value: address.value.districtId ?? "",
    options: address.districts.map((district) => ({
      value: district.id,
      label: district.name[address.lang],
    })),
    onPick: (picked) => address.set({ districtId: picked || null }),
    emptyDisabled: address.districts.length === 0,
    props,
  })
}

type TextProps = Omit<
  React.ComponentProps<typeof Input>,
  "value" | "defaultValue" | "onValueChange"
>

function AddressText({
  address,
  field,
  value,
  onText,
  props,
}: {
  address: AddressContextValue
  field: AddressFieldName
  value: string
  onText: (text: string) => void
  props: TextProps
}) {
  return (
    <Input
      id={address.ids[field]}
      name={address.fieldName(field)}
      disabled={address.disabled}
      readOnly={address.readOnly}
      data-field={field}
      data-address-text=""
      {...props}
      value={value}
      onValueChange={onText}
    />
  )
}

/**
 * The municipality: a select of the district's local levels when `localLevels` gives data, else a
 * text field. Pass `asText` to always type it.
 */
export function AddressMunicipality({
  asText = false,
  ...props
}: (PartProps<"select", SelectState> | TextProps) & { asText?: boolean }) {
  const address = useAddress("AddressMunicipality")
  if (!address.hasSource || asText) {
    return AddressText({
      address,
      field: "municipality",
      value: address.value.municipality,
      onText: (municipality) => address.set({ municipality }),
      props: { autoComplete: "address-level2", ...(props as TextProps) },
    })
  }
  const levels = address.levels ?? []
  return AddressSelect({
    address,
    field: "municipality",
    value: address.value.municipality,
    options: levels.map((level) => ({ value: level.id, label: level.name[address.lang] })),
    onPick: (municipality) => address.set({ municipality }),
    emptyDisabled: levels.length === 0,
    props: props as PartProps<"select", SelectState>,
  })
}

/** The ward: a select of the municipality's wards when known, else a number field. */
export function AddressWard(props: (PartProps<"select", SelectState> | TextProps) & object) {
  const address = useAddress("AddressWard")
  const level = address.levels?.find((item) => item.id === address.value.municipality)
  if (!level) {
    return AddressText({
      address,
      field: "ward",
      value: address.value.ward === null ? "" : String(address.value.ward),
      onText: (text) => {
        const digits = text
          .replace(/[०-९]/g, (d) => String("०१२३४५६७८९".indexOf(d)))
          .replace(/\D/g, "")
        address.set({ ward: digits ? Math.min(Number(digits), 99) : null })
      },
      props: { inputMode: "numeric", ...(props as TextProps) },
    })
  }
  const digits = (n: number) =>
    address.lang === "ne"
      ? String(n).replace(/\d/g, (d) => "०१२३४५६७८९"[Number(d)] ?? d)
      : String(n)
  return AddressSelect({
    address,
    field: "ward",
    value: address.value.ward === null ? "" : String(address.value.ward),
    options: Array.from({ length: level.wards }, (_, index) => ({
      value: String(index + 1),
      label: digits(index + 1),
    })),
    onPick: (picked) => address.set({ ward: picked ? Number(picked) : null }),
    emptyDisabled: false,
    props: props as PartProps<"select", SelectState>,
  })
}

/** Tole, street or house: a text field. */
export function AddressTole(props: TextProps) {
  const address = useAddress("AddressTole")
  return AddressText({
    address,
    field: "tole",
    value: address.value.tole,
    onText: (tole) => address.set({ tole }),
    props: { autoComplete: "address-line1", ...props },
  })
}

/** A nearby landmark, which deliveries in Nepal often rely on: a text field. */
export function AddressLandmark(props: TextProps) {
  const address = useAddress("AddressLandmark")
  return AddressText({
    address,
    field: "landmark",
    value: address.value.landmark,
    onText: (landmark) => address.set({ landmark }),
    props: { autoComplete: "address-line2", ...props },
  })
}

/** The postal code: a five-digit text field. Not in the default layout; add it where you want it. */
export function AddressPostalCode(props: TextProps) {
  const address = useAddress("AddressPostalCode")
  return AddressText({
    address,
    field: "postalCode",
    value: address.value.postalCode,
    onText: (text) => address.set({ postalCode: text.replace(/[^\d०-९]/g, "").slice(0, 5) }),
    props: { inputMode: "numeric", autoComplete: "postal-code", ...props },
  })
}
