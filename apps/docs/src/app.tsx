import {
  amountInWords,
  formatBs,
  formatNpr,
  type Lang,
  parseAmount,
  toIsoDate,
} from "@nepali-ui/core"
import { type Address, formatAddress, getDistricts, localName, PROVINCES } from "@nepali-ui/data"
import {
  BsCalendar,
  PhoneInput as HeadlessPhoneInput,
  NepaliUIProvider,
  type PhoneStatus,
} from "@nepali-ui/react"
import { nepalId, phone } from "@nepali-ui/schemas"
import { NEPAL_HOLIDAYS } from "nepali-day-picker/holidays"
import * as React from "react"
import { CheckoutForm } from "@/registry/blocks/checkout-form"
import { KycForm } from "@/registry/blocks/kyc-form"
import { AddressFields } from "@/registry/nepali-ui/address-fields"
import { DeliverySlotPicker } from "@/registry/nepali-ui/delivery-slot-picker"
import { HolidayCalendar } from "@/registry/nepali-ui/holiday-calendar"
import { NepaliCalendar } from "@/registry/nepali-ui/nepali-calendar"
import { NepaliDateInput } from "@/registry/nepali-ui/nepali-date-input"
import { NepaliDatePicker } from "@/registry/nepali-ui/nepali-date-picker"
import { NepaliDateRangePicker } from "@/registry/nepali-ui/nepali-date-range-picker"
import { NepaliIdInput } from "@/registry/nepali-ui/nepali-id-input"
import { NepaliTextarea, NepaliTextInput } from "@/registry/nepali-ui/nepali-text-input"
import { NPRCurrencyInput } from "@/registry/nepali-ui/npr-currency-input"
import { PaymentMethodSelect } from "@/registry/nepali-ui/payment-method-select"
import { BsMonthPicker, FiscalYearPicker } from "@/registry/nepali-ui/period-pickers"
import { PhoneInput } from "@/registry/nepali-ui/phone-input"
import { ShippingBillingAddress } from "@/registry/nepali-ui/shipping-billing-address"

const REGISTRY = "https://sandeshthapa07.github.io/nepali-ui-kit/r"

export function App() {
  const [lang, setLang] = React.useState<Lang>("ne")
  const [dark, setDark] = React.useState(false)
  const t = (ne: string, en: string) => (lang === "ne" ? ne : en)

  React.useEffect(() => {
    document.documentElement.classList.toggle("dark", dark)
    document.documentElement.lang = lang
  }, [dark, lang])

  return (
    <NepaliUIProvider lang={lang}>
      <div className="mx-auto max-w-5xl px-4 py-10">
        <header className="mb-10 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Nepali UI</h1>
            <p className="mt-1 text-muted-foreground">
              {t(
                "ui-sdk मा बनेका, पूर्ण रूपमा अनुकूलन गर्न मिल्ने नेपाली React कम्पोनेन्टहरू।",
                "Highly customizable Nepali React components, built on ui-sdk.",
              )}
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              className="h-9 cursor-pointer rounded-md border px-3 text-sm hover:bg-accent"
              onClick={() => setLang(lang === "ne" ? "en" : "ne")}
            >
              {lang === "ne" ? "English" : "नेपाली"}
            </button>
            <button
              type="button"
              className="h-9 cursor-pointer rounded-md border px-3 text-sm hover:bg-accent"
              onClick={() => setDark(!dark)}
            >
              {dark ? t("उज्यालो", "Light") : t("अँध्यारो", "Dark")}
            </button>
          </div>
        </header>

        <Section
          title={t("नेपाली पात्रो", "Nepali Calendar")}
          install={`npx shadcn@latest add ${REGISTRY}/nepali-calendar.json`}
        >
          <CalendarDemo lang={lang} />
        </Section>

        <Section
          title={t("नेपाली मिति छनोट", "Nepali Date Picker")}
          install={`npx shadcn@latest add ${REGISTRY}/nepali-date-picker.json`}
        >
          <DatePickerDemo lang={lang} />
        </Section>

        <Section
          title={t("फोन नम्बर", "Phone Input")}
          install={`npx shadcn@latest add ${REGISTRY}/phone-input.json`}
        >
          <PhoneDemo lang={lang} />
        </Section>

        <Section
          title={t("मिति दायरा", "Date Range Picker")}
          install={`npx shadcn@latest add ${REGISTRY}/nepali-date-range-picker.json`}
        >
          <RangeDemo />
        </Section>

        <Section
          title={t("मिति टाइप गर्ने", "Date Input")}
          install={`npx shadcn@latest add ${REGISTRY}/nepali-date-input.json`}
        >
          <DateInputDemo lang={lang} />
        </Section>

        <Section
          title={t("रकम (रुपैयाँ)", "NPR Currency Input")}
          install={`npx shadcn@latest add ${REGISTRY}/npr-currency-input.json`}
        >
          <div className="max-w-sm">
            <NPRCurrencyInput name="amount" placeholder="0" defaultValue={150000} />
          </div>
        </Section>

        <Section
          title={t("ठेगाना", "Address Fields")}
          install={`npx shadcn@latest add ${REGISTRY}/address-fields.json`}
        >
          <AddressDemo lang={lang} />
        </Section>

        <Section
          title={t("ढुवानी र बिलिङ ठेगाना", "Shipping and Billing Address")}
          install={`npx shadcn@latest add ${REGISTRY}/shipping-billing-address.json`}
        >
          <ShippingBillingAddress name="checkout" />
        </Section>

        <Section
          title={t("महिना र आर्थिक वर्ष", "Month and Fiscal Year Pickers")}
          install={`npx shadcn@latest add ${REGISTRY}/period-pickers.json`}
        >
          <div className="flex flex-wrap items-start gap-6">
            <BsMonthPicker name="month" />
            <FiscalYearPicker name="fiscalYear" showPrefix />
          </div>
        </Section>

        <Section
          title={t("बिदा पात्रो", "Holiday Calendar")}
          install={`npx shadcn@latest add ${REGISTRY}/holiday-calendar.json`}
        >
          <HolidayCalendar />
        </Section>

        <Section
          title={t("परिचय र कर नम्बर", "ID and Tax Numbers")}
          install={`npx shadcn@latest add ${REGISTRY}/nepali-id-input.json`}
        >
          <IdDemo lang={lang} />
        </Section>

        <Section title={t("प्रमाणीकरण", "Validation schemas")} install="npm i @nepali-ui/schemas">
          <SchemaDemo lang={lang} />
        </Section>

        <Section
          title={t("रोमनबाट नेपाली टाइप", "Romanized Nepali typing")}
          install={`npx shadcn@latest add ${REGISTRY}/nepali-text-input.json`}
        >
          <div className="flex max-w-lg flex-col gap-3">
            <NepaliTextInput aria-label={t("नाम", "Name")} placeholder="mero naam raam ho" />
            <NepaliTextarea
              aria-label={t("सन्देश", "Message")}
              placeholder="namaste! tapaaIlaaI kasto chha?"
            />
            <p className="text-xs text-muted-foreground">
              {t(
                "Ctrl+Space ले रोमन टाइपिङ बन्द/खोल्छ।",
                "Ctrl+Space switches romanized typing off and on.",
              )}
            </p>
          </div>
        </Section>

        <Section
          title={t("भुक्तानी विधि", "Payment method")}
          install={`npx shadcn@latest add ${REGISTRY}/payment-method-select.json`}
        >
          <PaymentMethodSelect name="payment" />
        </Section>

        <Section
          title={t("डेलिभरी समय", "Delivery slot")}
          install={`npx shadcn@latest add ${REGISTRY}/delivery-slot-picker.json`}
        >
          <DeliverySlotPicker name="delivery" startOffset={1} events={NEPAL_HOLIDAYS} />
        </Section>

        <Section
          title={t("चेकआउट फारम (ब्लक)", "Checkout form (block)")}
          install={`npx shadcn@latest add ${REGISTRY}/checkout-form.json`}
        >
          <CheckoutForm
            items={[
              { id: "tea", name: t("इलाम चिया", "Ilam tea"), quantity: 2, price: 450 },
              { id: "dhaka", name: t("ढाका टोपी", "Dhaka topi"), quantity: 1, price: 1200 },
            ]}
            onSubmit={(data) => window.alert(JSON.stringify(data, null, 2))}
          />
        </Section>

        <Section
          title={t("केवाइसी फारम (ब्लक)", "KYC form (block)")}
          install={`npx shadcn@latest add ${REGISTRY}/kyc-form.json`}
        >
          <KycForm onSubmit={(data) => window.alert(JSON.stringify(data, null, 2))} />
        </Section>

        <Section
          title={t("हेडलेस + सादा CSS थिम", "Headless + plain CSS theme")}
          install="npm i @nepali-ui/react @nepali-ui/styles @ui-sdk/react @ui-sdk/core"
        >
          <p className="mb-4 text-sm text-muted-foreground">
            {t(
              "उही कम्पोनेन्ट, Tailwind बिना: @nepali-ui/styles/theme.css ले data-slot बाट स्टाइल गर्छ।",
              "The same components without Tailwind: @nepali-ui/styles/theme.css styles them by data-slot.",
            )}
          </p>
          <div className="flex flex-wrap items-start gap-6">
            <BsCalendar events={NEPAL_HOLIDAYS} />
            <HeadlessPhoneInput />
          </div>
        </Section>

        <Section
          title={t("रकम र ठेगाना सहयोगीहरू", "Money and address helpers")}
          install="npm i @nepali-ui/core @nepali-ui/data"
        >
          <HelpersDemo lang={lang} />
        </Section>
      </div>
    </NepaliUIProvider>
  )
}

function Section({
  title,
  install,
  children,
}: {
  title: string
  install: string
  children: React.ReactNode
}) {
  return (
    <section className="mb-12">
      <h2 className="mb-2 text-xl font-semibold">{title}</h2>
      <pre className="mb-4 overflow-x-auto rounded-md bg-muted px-3 py-2 text-xs">
        <code>{install}</code>
      </pre>
      <div className="rounded-xl border p-6">{children}</div>
    </section>
  )
}

function CalendarDemo({ lang }: { lang: Lang }) {
  const [value, setValue] = React.useState<Date | null>(new Date())
  return (
    <div className="flex flex-wrap items-start gap-6">
      <NepaliCalendar value={value} onValueChange={setValue} events={NEPAL_HOLIDAYS} showAdDates />
      <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-sm">
        <dt className="text-muted-foreground">BS</dt>
        <dd>{value ? formatBs(value, "full", { lang }) : "—"}</dd>
        <dt className="text-muted-foreground">AD</dt>
        <dd>{value ? toIsoDate(value) : "—"}</dd>
      </dl>
    </div>
  )
}

function DatePickerDemo({ lang }: { lang: Lang }) {
  const [value, setValue] = React.useState<Date | null>(null)
  const [submitted, setSubmitted] = React.useState<string | null>(null)
  return (
    <form
      className="flex flex-wrap items-center gap-3"
      onSubmit={(event) => {
        event.preventDefault()
        setSubmitted(String(new FormData(event.currentTarget).get("date")))
      }}
    >
      <NepaliDatePicker
        name="date"
        value={value}
        onValueChange={setValue}
        events={NEPAL_HOLIDAYS}
        max={new Date()}
      />
      <button
        type="submit"
        className="h-9 cursor-pointer rounded-md bg-primary px-4 text-sm text-primary-foreground"
      >
        {lang === "ne" ? "पेश गर्नुहोस्" : "Submit"}
      </button>
      {submitted !== null && (
        <code className="text-sm text-muted-foreground">date={submitted || "(empty)"}</code>
      )}
    </form>
  )
}

function PhoneDemo({ lang }: { lang: Lang }) {
  const [status, setStatus] = React.useState<PhoneStatus | null>(null)
  return (
    <div className="flex max-w-md flex-col gap-3">
      <PhoneInput name="phone" placeholder="98XXXXXXXX" onStatusChange={setStatus} />
      <code className="text-xs text-muted-foreground">
        {status
          ? JSON.stringify({
              valid: status.valid,
              e164: status.info?.e164,
              operator: status.operator,
              type: status.info?.type,
            })
          : lang === "ne"
            ? "नम्बर टाइप गर्नुहोस्, जस्तै ९८०१२३४५६७"
            : "Type a number, such as 9801234567"}
      </code>
    </div>
  )
}

function HelpersDemo({ lang }: { lang: Lang }) {
  const [amount, setAmount] = React.useState("150000.50")
  const [provinceId, setProvinceId] = React.useState(3)
  const value = parseAmount(amount)
  const inputClass = "h-9 rounded-md border bg-background px-3 text-sm"
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div className="flex flex-col gap-2">
        <input
          className={inputClass}
          value={amount}
          onChange={(event) => setAmount(event.target.value)}
        />
        {value !== null && (
          <>
            <div className="text-lg font-semibold">
              {formatNpr(value, { symbol: "रु", digits: lang })}
            </div>
            <div className="text-sm text-muted-foreground">{amountInWords(value, { lang })}</div>
          </>
        )}
      </div>
      <div className="flex flex-col gap-2">
        <select
          className={inputClass}
          value={provinceId}
          onChange={(event) => setProvinceId(Number(event.target.value))}
        >
          {PROVINCES.map((province) => (
            <option key={province.id} value={province.id}>
              {localName(province, lang)}
            </option>
          ))}
        </select>
        <select className={inputClass}>
          {getDistricts(provinceId).map((district) => (
            <option key={district.id} value={district.id}>
              {localName(district, lang)}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

function RangeDemo() {
  const [range, setRange] = React.useState<{ from: Date; to: Date } | null>(null)
  return (
    <div className="flex flex-wrap items-center gap-3">
      <NepaliDateRangePicker
        value={range}
        onValueChange={setRange}
        events={NEPAL_HOLIDAYS}
        startName="from"
        endName="to"
      />
      {range && (
        <code className="text-sm text-muted-foreground">
          {toIsoDate(range.from)} → {toIsoDate(range.to)}
        </code>
      )}
    </div>
  )
}

function DateInputDemo({ lang }: { lang: Lang }) {
  const [value, setValue] = React.useState<Date | null>(null)
  return (
    <div className="flex max-w-sm flex-col gap-2">
      <NepaliDateInput name="dob" max={new Date()} onValueChange={setValue} />
      <span className="text-sm text-muted-foreground">
        {value
          ? `${formatBs(value, "full", { lang })} · AD ${toIsoDate(value)}`
          : lang === "ne"
            ? "२०८२०११२ वा 12 Baisakh 2082 टाइप गर्नुहोस्"
            : "Type 20820112 or 12 Baisakh 2082"}
      </span>
    </div>
  )
}

function AddressDemo({ lang }: { lang: Lang }) {
  const [address, setAddress] = React.useState<Address | null>(null)
  return (
    <div className="flex flex-col gap-4">
      <AddressFields name="address" onValueChange={setAddress} />
      {address && (
        <p className="text-sm text-muted-foreground">{formatAddress(address, { lang })}</p>
      )}
    </div>
  )
}

function IdDemo({ lang }: { lang: Lang }) {
  const kinds = [
    ["pan", "प्यान", "PAN"],
    ["nid", "राष्ट्रिय परिचय नम्बर", "National ID"],
    ["citizenship", "नागरिकता नम्बर", "Citizenship"],
    ["passport", "राहदानी", "Passport"],
  ] as const
  return (
    <div className="grid max-w-xl gap-4 sm:grid-cols-2">
      {kinds.map(([kind, ne, en]) => (
        <div key={kind} className="flex flex-col gap-1.5">
          <label htmlFor={`id-${kind}`} className="text-sm font-medium">
            {lang === "ne" ? ne : en}
          </label>
          <NepaliIdInput id={`id-${kind}`} kind={kind} name={kind} />
        </div>
      ))}
    </div>
  )
}

function SchemaDemo({ lang }: { lang: Lang }) {
  const [text, setText] = React.useState("")
  const [pan, setPan] = React.useState("")
  const phoneResult = phone({ lang, allow: ["mobile"] })["~standard"].validate(text)
  const panResult = nepalId("pan", { lang })["~standard"].validate(pan)
  const show = (result: typeof phoneResult) =>
    result.issues ? `✗ ${result.issues[0]?.message}` : `✓ ${JSON.stringify(result.value)}`
  const inputClass = "h-9 rounded-md border bg-background px-3 text-sm"
  return (
    <div className="grid max-w-xl gap-3">
      <p className="text-sm text-muted-foreground">
        {lang === "ne"
          ? "Standard Schema: react-hook-form, TanStack Form वा Zod सँग प्रयोग गर्न मिल्छ।"
          : "Standard Schema: works with react-hook-form, TanStack Form and other consumers."}
      </p>
      <input
        className={inputClass}
        aria-label="phone()"
        placeholder="phone({ allow: ['mobile'] })"
        value={text}
        onChange={(e) => setText(e.target.value)}
      />
      <code className="text-xs">{show(phoneResult)}</code>
      <input
        className={inputClass}
        aria-label="nepalId(pan)"
        placeholder='nepalId("pan")'
        value={pan}
        onChange={(e) => setPan(e.target.value)}
      />
      <code className="text-xs">{show(panResult)}</code>
    </div>
  )
}
