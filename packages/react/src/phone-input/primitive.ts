import {
  type Lang,
  MOBILE_OPERATORS,
  type PhoneInfo,
  type PhoneType,
  parsePhone,
} from "@nepali-ui/core"
import { definePrimitive } from "@ui-sdk/core"

/** Operator names for the badge, by operator id. Add your own when you pass `operators`. */
export const OPERATOR_NAMES: Readonly<Record<string, { ne: string; en: string }>> = {
  ntc: { ne: "नेपाल टेलिकम", en: "Nepal Telecom" },
  ncell: { ne: "एनसेल", en: "Ncell" },
  smartcell: { ne: "स्मार्ट सेल", en: "Smart Cell" },
  utl: { ne: "यूटीएल", en: "UTL" },
}

export type PhoneInputPrimitiveOptions = {
  /** What the field holds, as typed. The React component always passes it. */
  value?: string
  /** Kinds of number accepted. Default both. */
  allow?: PhoneType[]
  /** Mobile prefixes by operator. Default `MOBILE_OPERATORS`. */
  operators?: Readonly<Record<string, readonly string[]>>
  /** Operator names by id, for the badge. Default `OPERATOR_NAMES`. */
  operatorNames?: Readonly<Record<string, { ne: string; en: string }>>
  /** Script of the operator's name. Default `"ne"`. */
  lang?: Lang
  /** Submits the number as +977… under this name, through a hidden input. */
  name?: string
}

export type PhoneInputState = {
  value: string
  allow: PhoneType[]
  operators: Readonly<Record<string, readonly string[]>>
  operatorNames: Readonly<Record<string, { ne: string; en: string }>>
  lang: Lang
  name: string | null
}

export function phoneInputSettings(options: PhoneInputPrimitiveOptions): PhoneInputState {
  return {
    value: options.value ?? "",
    allow: options.allow && options.allow.length > 0 ? options.allow : ["mobile", "landline"],
    operators: options.operators ?? MOBILE_OPERATORS,
    operatorNames: options.operatorNames ?? OPERATOR_NAMES,
    lang: options.lang ?? "ne",
    name: options.name ?? null,
  }
}

/** What a phone field knows about its value. */
export type PhoneStatus = {
  info: PhoneInfo | null
  /** A complete number of an allowed kind. */
  valid: boolean
  /** Long enough to judge, and wrong: bad digits, or a kind that isn't allowed. Empty and partial input is never invalid. */
  invalid: boolean
  operator: string | null
  operatorName: string | null
}

export function phoneStatus(state: PhoneInputState): PhoneStatus {
  const info = parsePhone(state.value, { operators: state.operators })
  const allowed = !!info?.type && state.allow.includes(info.type)
  const valid = !!info?.valid && allowed
  const complete = !!info && info.national.length >= (info.type === "mobile" ? 10 : 8)
  const operator = info?.operator ?? null
  return {
    info,
    valid,
    invalid:
      !!info && ((complete && !valid) || (!!info.type && info.national.length >= 2 && !allowed)),
    operator,
    operatorName: operator ? (state.operatorNames[operator]?.[state.lang] ?? operator) : null,
  }
}

export const phoneInput = definePrimitive({
  name: "phone-input",
  options: {
    value: "string",
    allow: "list",
    operators: "value",
    operatorNames: "value",
    lang: "string",
    name: "string",
  },
  state: (options: PhoneInputPrimitiveOptions): PhoneInputState => phoneInputSettings(options),
  sync: (options) => phoneInputSettings(options),
  api: () => ({}),
  slots: (slot) => ({
    root: slot<{}, PhoneStatus & { value: string }>({
      state: (state) => ({ ...phoneStatus(state), value: state.value }),
      attrs: (state) => {
        const status = phoneStatus(state)
        return {
          "data-valid": status.valid ? "" : undefined,
          "data-invalid": status.invalid ? "" : undefined,
          "data-type": status.info?.type ?? undefined,
          "data-operator": status.operator ?? undefined,
        }
      },
    }),
    prefix: slot({
      attrs: () => ({ "data-country": "NP" }),
    }),
    operator: slot<{}, { operator: string | null; name: string | null }>({
      present: (state) => phoneStatus(state).operator !== null,
      state: (state) => {
        const status = phoneStatus(state)
        return { operator: status.operator, name: status.operatorName }
      },
      attrs: (state) => ({ "data-operator": phoneStatus(state).operator ?? undefined }),
    }),
    hidden: slot({
      present: (state) => state.name !== null,
      attrs: (state) => ({
        type: "hidden",
        name: state.name ?? undefined,
        value: phoneStatus(state).info?.e164 ?? "",
      }),
    }),
  }),
})
