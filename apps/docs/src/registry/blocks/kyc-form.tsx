"use client"

import type { Lang } from "@nepali-ui/core"
import { type Address, DISTRICTS, EMPTY_ADDRESS } from "@nepali-ui/data"
import { useNepaliUI } from "@nepali-ui/react"
import {
  address,
  bsDate,
  nepalId,
  optional,
  phone,
  type StandardIssue,
  type StandardSchemaV1,
} from "@nepali-ui/schemas"
import * as React from "react"
import { cn } from "@/lib/utils"
import { AddressFields } from "@/registry/nepali-ui/address-fields"
import { NepaliDateInput } from "@/registry/nepali-ui/nepali-date-input"
import { NepaliIdInput } from "@/registry/nepali-ui/nepali-id-input"
import { NepaliTextInput } from "@/registry/nepali-ui/nepali-text-input"
import { PhoneInput } from "@/registry/nepali-ui/phone-input"

export interface KycData {
  nameEn: string
  nameNe: string
  dateOfBirth: Date
  gender: string
  phone: string
  fatherName: string
  grandfatherName: string
  citizenshipNumber: string
  citizenshipDistrict: string
  citizenshipIssued: Date
  pan: string | null
  nid: string | null
  permanentAddress: Address
  temporaryAddress: Address
}

const TEXT: Record<Lang, Record<string, string>> = {
  ne: {
    personal: "व्यक्तिगत विवरण",
    nameEn: "पूरा नाम (अंग्रेजीमा)",
    nameNe: "पूरा नाम (नेपालीमा)",
    nameNeHint: "रोमनमा टाइप गर्नुहोस्: raam → राम",
    dob: "जन्म मिति (वि.सं.)",
    gender: "लिङ्ग",
    male: "पुरुष",
    female: "महिला",
    other: "अन्य",
    phone: "मोबाइल नम्बर",
    family: "परिवार",
    father: "बुबाको नाम",
    grandfather: "हजुरबुबाको नाम",
    documents: "कागजात",
    citizenship: "नागरिकता नम्बर",
    district: "जारी जिल्ला",
    issued: "जारी मिति (वि.सं.)",
    pan: "प्यान (भए)",
    nid: "राष्ट्रिय परिचय नम्बर (भए)",
    permanent: "स्थायी ठेगाना",
    temporary: "अस्थायी ठेगाना",
    same: "अस्थायी ठेगाना स्थायी जस्तै",
    choose: "छान्नुहोस्",
    submit: "पेश गर्नुहोस्",
    required: "यो भर्नुहोस्",
  },
  en: {
    personal: "Personal details",
    nameEn: "Full name (English)",
    nameNe: "Full name (Nepali)",
    nameNeHint: "Type it in roman letters: raam → राम",
    dob: "Date of birth (BS)",
    gender: "Gender",
    male: "Male",
    female: "Female",
    other: "Other",
    phone: "Mobile number",
    family: "Family",
    father: "Father's name",
    grandfather: "Grandfather's name",
    documents: "Documents",
    citizenship: "Citizenship number",
    district: "Issuing district",
    issued: "Date issued (BS)",
    pan: "PAN (if any)",
    nid: "National ID number (if any)",
    permanent: "Permanent address",
    temporary: "Temporary address",
    same: "Temporary address is the same",
    choose: "Select…",
    submit: "Submit",
    required: "Fill this in",
  },
}

const input =
  "h-9 w-full rounded-md border bg-background px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"

function Field({
  id,
  label,
  hint,
  error,
  className,
  children,
}: {
  id: string
  label: string
  hint?: string
  error?: string | undefined
  className?: string
  children: React.ReactNode
}) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      {children}
      {hint && !error ? <p className="text-xs text-muted-foreground">{hint}</p> : null}
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
    </div>
  )
}

export interface KycFormProps {
  onSubmit: (data: KycData) => void | Promise<void>
  className?: string
}

/**
 * A KYC block in the shape Nepali banks and wallets use: names in English and Nepali (typed in
 * roman letters), BS dates, family names, citizenship details, PAN and NID, and permanent and
 * temporary addresses. Values are checked with @nepali-ui/schemas before `onSubmit`.
 * It's your file now: drop fields your regulator doesn't ask for, or add your own.
 */
export function KycForm({ onSubmit, className }: KycFormProps) {
  const { lang } = useNepaliUI()
  const t = TEXT[lang]
  const today = React.useMemo(() => new Date(), [])
  const [values, setValues] = React.useState({
    nameEn: "",
    nameNe: "",
    dateOfBirth: null as Date | null,
    gender: "",
    phone: "",
    fatherName: "",
    grandfatherName: "",
    citizenshipNumber: "",
    citizenshipDistrict: "",
    citizenshipIssued: null as Date | null,
    pan: "",
    nid: "",
    permanentAddress: { ...EMPTY_ADDRESS } as Address,
    temporaryAddress: { ...EMPTY_ADDRESS } as Address,
    sameAddress: true,
  })
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const set = <K extends keyof typeof values>(key: K, value: (typeof values)[K]) =>
    setValues((current) => ({ ...current, [key]: value }))

  function validate(): KycData | null {
    const next: Record<string, string> = {}
    const check = <O,>(
      key: string,
      schema: StandardSchemaV1<unknown, O>,
      value: unknown,
    ): O | undefined => {
      const result = schema["~standard"].validate(value)
      if (result.issues) {
        for (const issue of result.issues as readonly StandardIssue[]) {
          const path = [key, ...(issue.path ?? []).map(String)].join(".")
          next[path] ??= issue.message
        }
        return undefined
      }
      return result.value
    }
    const required = (key: string, value: string) => {
      if (!value.trim()) next[key] = t.required ?? ""
    }
    required("nameEn", values.nameEn)
    required("nameNe", values.nameNe)
    required("gender", values.gender)
    required("fatherName", values.fatherName)
    required("grandfatherName", values.grandfatherName)
    required("citizenshipDistrict", values.citizenshipDistrict)
    const dateOfBirth = check("dateOfBirth", bsDate({ lang, max: today }), values.dateOfBirth)
    const issued = check(
      "citizenshipIssued",
      bsDate({ lang, max: today }),
      values.citizenshipIssued,
    )
    const mobile = check("phone", phone({ lang, allow: ["mobile"] }), values.phone)
    const citizenship = check(
      "citizenshipNumber",
      nepalId("citizenship", { lang }),
      values.citizenshipNumber,
    )
    const pan = check("pan", optional(nepalId("pan", { lang })), values.pan)
    const nid = check("nid", optional(nepalId("nid", { lang })), values.nid)
    const permanent = check("permanentAddress", address({ lang }), values.permanentAddress)
    const temporary = values.sameAddress
      ? permanent
      : check("temporaryAddress", address({ lang }), values.temporaryAddress)
    setErrors(next)
    if (
      Object.keys(next).length > 0 ||
      !dateOfBirth ||
      !issued ||
      !mobile ||
      !citizenship ||
      !permanent ||
      !temporary
    ) {
      return null
    }
    return {
      nameEn: values.nameEn.trim(),
      nameNe: values.nameNe.trim(),
      dateOfBirth,
      gender: values.gender,
      phone: mobile,
      fatherName: values.fatherName.trim(),
      grandfatherName: values.grandfatherName.trim(),
      citizenshipNumber: citizenship,
      citizenshipDistrict: values.citizenshipDistrict,
      citizenshipIssued: issued,
      pan: pan ?? null,
      nid: nid ?? null,
      permanentAddress: permanent,
      temporaryAddress: temporary,
    }
  }

  const errorAt = (key: string) =>
    Object.entries(errors).find(([path]) => path === key || path.startsWith(`${key}.`))?.[1]
  const section = "grid gap-4 sm:grid-cols-2"
  const title = "text-base font-semibold sm:col-span-2"

  return (
    <form
      noValidate
      className={cn("flex flex-col gap-8", className)}
      onSubmit={async (event) => {
        event.preventDefault()
        const data = validate()
        if (data) await onSubmit(data)
      }}
    >
      <section className={section}>
        <h3 className={title}>{t.personal}</h3>
        <Field id="kyc-name-en" label={t.nameEn ?? ""} error={errorAt("nameEn")}>
          <input
            id="kyc-name-en"
            name="nameEn"
            autoComplete="name"
            className={input}
            value={values.nameEn}
            aria-invalid={errorAt("nameEn") ? true : undefined}
            onChange={(event) => set("nameEn", event.target.value)}
          />
        </Field>
        <Field
          id="kyc-name-ne"
          label={t.nameNe ?? ""}
          hint={t.nameNeHint}
          error={errorAt("nameNe")}
        >
          <NepaliTextInput
            id="kyc-name-ne"
            name="nameNe"
            value={values.nameNe}
            aria-invalid={errorAt("nameNe") ? true : undefined}
            onValueChange={(value) => set("nameNe", value)}
          />
        </Field>
        <Field id="kyc-dob" label={t.dob ?? ""} error={errorAt("dateOfBirth")}>
          <NepaliDateInput
            id="kyc-dob"
            name="dateOfBirth"
            max={today}
            value={values.dateOfBirth}
            onValueChange={(value) => set("dateOfBirth", value)}
          />
        </Field>
        <Field id="kyc-gender" label={t.gender ?? ""} error={errorAt("gender")}>
          <select
            id="kyc-gender"
            name="gender"
            className={input}
            value={values.gender}
            aria-invalid={errorAt("gender") ? true : undefined}
            onChange={(event) => set("gender", event.target.value)}
          >
            <option value="">{t.choose}</option>
            <option value="male">{t.male}</option>
            <option value="female">{t.female}</option>
            <option value="other">{t.other}</option>
          </select>
        </Field>
        <Field id="kyc-phone" label={t.phone ?? ""} error={errorAt("phone")}>
          <PhoneInput
            inputId="kyc-phone"
            name="phone"
            allow={["mobile"]}
            value={values.phone}
            onValueChange={(value) => set("phone", value)}
          />
        </Field>
      </section>

      <section className={section}>
        <h3 className={title}>{t.family}</h3>
        <Field id="kyc-father" label={t.father ?? ""} error={errorAt("fatherName")}>
          <input
            id="kyc-father"
            name="fatherName"
            className={input}
            value={values.fatherName}
            aria-invalid={errorAt("fatherName") ? true : undefined}
            onChange={(event) => set("fatherName", event.target.value)}
          />
        </Field>
        <Field id="kyc-grandfather" label={t.grandfather ?? ""} error={errorAt("grandfatherName")}>
          <input
            id="kyc-grandfather"
            name="grandfatherName"
            className={input}
            value={values.grandfatherName}
            aria-invalid={errorAt("grandfatherName") ? true : undefined}
            onChange={(event) => set("grandfatherName", event.target.value)}
          />
        </Field>
      </section>

      <section className={section}>
        <h3 className={title}>{t.documents}</h3>
        <Field
          id="kyc-citizenship"
          label={t.citizenship ?? ""}
          error={errorAt("citizenshipNumber")}
        >
          <NepaliIdInput
            id="kyc-citizenship"
            kind="citizenship"
            name="citizenshipNumber"
            value={values.citizenshipNumber}
            onValueChange={(value) => set("citizenshipNumber", value)}
          />
        </Field>
        <Field id="kyc-district" label={t.district ?? ""} error={errorAt("citizenshipDistrict")}>
          <select
            id="kyc-district"
            name="citizenshipDistrict"
            className={input}
            value={values.citizenshipDistrict}
            aria-invalid={errorAt("citizenshipDistrict") ? true : undefined}
            onChange={(event) => set("citizenshipDistrict", event.target.value)}
          >
            <option value="">{t.choose}</option>
            {[...DISTRICTS]
              .sort((a, b) => a.name[lang].localeCompare(b.name[lang], lang))
              .map((district) => (
                <option key={district.id} value={district.id}>
                  {district.name[lang]}
                </option>
              ))}
          </select>
        </Field>
        <Field id="kyc-issued" label={t.issued ?? ""} error={errorAt("citizenshipIssued")}>
          <NepaliDateInput
            id="kyc-issued"
            name="citizenshipIssued"
            max={today}
            value={values.citizenshipIssued}
            onValueChange={(value) => set("citizenshipIssued", value)}
          />
        </Field>
        <Field id="kyc-pan" label={t.pan ?? ""} error={errorAt("pan")}>
          <NepaliIdInput
            id="kyc-pan"
            kind="pan"
            name="pan"
            value={values.pan}
            onValueChange={(value) => set("pan", value)}
          />
        </Field>
        <Field id="kyc-nid" label={t.nid ?? ""} error={errorAt("nid")}>
          <NepaliIdInput
            id="kyc-nid"
            kind="nid"
            name="nid"
            value={values.nid}
            onValueChange={(value) => set("nid", value)}
          />
        </Field>
      </section>

      <section className="flex flex-col gap-4">
        <h3 className="text-base font-semibold">{t.permanent}</h3>
        <AddressFields
          name="permanentAddress"
          value={values.permanentAddress}
          onValueChange={(value) => set("permanentAddress", value)}
        />
        {errorAt("permanentAddress") ? (
          <p className="text-sm text-destructive">{errorAt("permanentAddress")}</p>
        ) : null}
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4 accent-primary"
            checked={values.sameAddress}
            onChange={(event) => set("sameAddress", event.target.checked)}
          />
          {t.same}
        </label>
        {values.sameAddress ? null : (
          <>
            <h3 className="text-base font-semibold">{t.temporary}</h3>
            <AddressFields
              name="temporaryAddress"
              value={values.temporaryAddress}
              onValueChange={(value) => set("temporaryAddress", value)}
            />
            {errorAt("temporaryAddress") ? (
              <p className="text-sm text-destructive">{errorAt("temporaryAddress")}</p>
            ) : null}
          </>
        )}
      </section>

      <button
        type="submit"
        className="h-10 w-fit cursor-pointer rounded-md bg-primary px-6 text-sm font-medium text-primary-foreground"
      >
        {t.submit}
      </button>
    </form>
  )
}
