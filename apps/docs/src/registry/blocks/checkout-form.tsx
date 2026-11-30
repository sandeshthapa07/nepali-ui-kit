"use client"

import type { Lang } from "@nepali-ui/core"
import { deliveryZone } from "@nepali-ui/data"
import { NPRAmount, useNepaliUI } from "@nepali-ui/react"
import { EMPTY_SHIPPING_BILLING, type ShippingBillingValue } from "@nepali-ui/react/address"
import type { DeliverySlotValue } from "@nepali-ui/react/checkout"
import { address, phone, type StandardIssue } from "@nepali-ui/schemas"
import { NEPAL_HOLIDAYS } from "nepali-day-picker/holidays"
import * as React from "react"
import { cn } from "@/lib/utils"
import { DeliverySlotPicker } from "@/registry/nepali-ui/delivery-slot-picker"
import { PaymentMethodSelect } from "@/registry/nepali-ui/payment-method-select"
import { PhoneInput } from "@/registry/nepali-ui/phone-input"
import { ShippingBillingAddress } from "@/registry/nepali-ui/shipping-billing-address"

export interface CartItem {
  id: string
  name: string
  quantity: number
  /** Price of one, in rupees. */
  price: number
}

export interface CheckoutData {
  name: string
  phone: string
  addresses: ShippingBillingValue
  delivery: DeliverySlotValue
  payment: string
  total: number
}

const TEXT: Record<Lang, Record<string, string>> = {
  ne: {
    contact: "सम्पर्क",
    name: "पूरा नाम",
    phone: "मोबाइल नम्बर",
    delivery: "डेलिभरी",
    payment: "भुक्तानी",
    summary: "अर्डर विवरण",
    subtotal: "जम्मा",
    fee: "डेलिभरी शुल्क",
    total: "कुल रकम",
    place: "अर्डर गर्नुहोस्",
    required: "यो भर्नुहोस्",
    slot: "डेलिभरी दिन र समय छान्नुहोस्",
    method: "भुक्तानी विधि छान्नुहोस्",
    chooseDistrict: "जिल्ला छानेपछि देखिन्छ",
  },
  en: {
    contact: "Contact",
    name: "Full name",
    phone: "Mobile number",
    delivery: "Delivery",
    payment: "Payment",
    summary: "Order summary",
    subtotal: "Subtotal",
    fee: "Delivery fee",
    total: "Total",
    place: "Place order",
    required: "Fill this in",
    slot: "Choose a delivery day and time",
    method: "Choose a payment method",
    chooseDistrict: "Shown once you choose a district",
  },
}

export interface CheckoutFormProps {
  items: readonly CartItem[]
  /** Delivery fee inside and outside the Kathmandu valley. */
  fees?: { insideValley: number; outsideValley: number }
  onSubmit: (data: CheckoutData) => void | Promise<void>
  className?: string
}

/**
 * A checkout block: contact, shipping and billing addresses, a delivery slot that skips Saturdays
 * and public holidays, a payment method, and an order summary priced by delivery zone. Values are
 * checked with @nepali-ui/schemas before `onSubmit`. It's your file now: change the steps, the
 * fees or the layout.
 */
export function CheckoutForm({
  items,
  fees = { insideValley: 100, outsideValley: 200 },
  onSubmit,
  className,
}: CheckoutFormProps) {
  const { lang } = useNepaliUI()
  const t = TEXT[lang]
  const [name, setName] = React.useState("")
  const [mobile, setMobile] = React.useState("")
  const [addresses, setAddresses] = React.useState<ShippingBillingValue>({
    ...EMPTY_SHIPPING_BILLING,
  })
  const [delivery, setDelivery] = React.useState<DeliverySlotValue | null>(null)
  const [payment, setPayment] = React.useState<string | null>(null)
  const [errors, setErrors] = React.useState<Record<string, string>>({})
  const [busy, setBusy] = React.useState(false)

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
  const zone = deliveryZone(addresses.shipping)
  const fee =
    zone === null ? null : zone === "inside-valley" ? fees.insideValley : fees.outsideValley
  const total = subtotal + (fee ?? 0)

  function validate(): CheckoutData | null {
    const next: Record<string, string> = {}
    const note = (key: string, issues: readonly StandardIssue[] | undefined) => {
      for (const issue of issues ?? []) {
        const path = [key, ...(issue.path ?? []).map(String)].join(".")
        next[path] ??= issue.message
      }
    }
    if (!name.trim()) next.name = t.required ?? ""
    const phoneResult = phone({ lang, allow: ["mobile"] })["~standard"].validate(mobile)
    note("phone", phoneResult.issues)
    const check = address({ lang })
    note("shipping", check["~standard"].validate(addresses.shipping).issues)
    if (!addresses.sameAsShipping)
      note("billing", check["~standard"].validate(addresses.billing).issues)
    if (!delivery?.slot) next.delivery = t.slot ?? ""
    if (!payment) next.payment = t.method ?? ""
    setErrors(next)
    if (Object.keys(next).length > 0 || phoneResult.issues || !delivery || !payment) return null
    return { name: name.trim(), phone: phoneResult.value, addresses, delivery, payment, total }
  }

  const sectionTitle = "text-base font-semibold"
  const error = (key: string) =>
    Object.entries(errors)
      .filter(([path]) => path === key || path.startsWith(`${key}.`))
      .map(([path, message]) => (
        <p key={path} className="text-sm text-destructive">
          {message}
        </p>
      ))

  return (
    <form
      noValidate
      className={cn("grid gap-8 lg:grid-cols-[1fr_20rem]", className)}
      onSubmit={async (event) => {
        event.preventDefault()
        const data = validate()
        if (!data) return
        setBusy(true)
        try {
          await onSubmit(data)
        } finally {
          setBusy(false)
        }
      }}
    >
      <div className="flex flex-col gap-8">
        <section className="flex flex-col gap-3">
          <h3 className={sectionTitle}>{t.contact}</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label htmlFor="checkout-name" className="text-sm font-medium">
                {t.name}
              </label>
              <input
                id="checkout-name"
                name="name"
                autoComplete="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                aria-invalid={errors.name ? true : undefined}
                className="h-9 rounded-md border bg-background px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring aria-invalid:border-destructive"
              />
              {error("name")}
            </div>
            <div className="flex flex-col gap-1.5">
              <label htmlFor="checkout-phone" className="text-sm font-medium">
                {t.phone}
              </label>
              <PhoneInput
                inputId="checkout-phone"
                name="phone"
                allow={["mobile"]}
                value={mobile}
                onValueChange={setMobile}
              />
              {error("phone")}
            </div>
          </div>
        </section>

        <section className="flex flex-col gap-3">
          <ShippingBillingAddress name="addresses" value={addresses} onValueChange={setAddresses} />
          {error("shipping")}
          {error("billing")}
        </section>

        <section className="flex flex-col gap-3">
          <h3 className={sectionTitle}>{t.delivery}</h3>
          <DeliverySlotPicker
            name="delivery"
            startOffset={1}
            events={NEPAL_HOLIDAYS}
            value={delivery}
            onValueChange={setDelivery}
          />
          {error("delivery")}
        </section>

        <section className="flex flex-col gap-3">
          <h3 className={sectionTitle}>{t.payment}</h3>
          <PaymentMethodSelect name="payment" value={payment} onValueChange={setPayment} />
          {error("payment")}
        </section>
      </div>

      <aside className="flex h-fit flex-col gap-4 rounded-xl border p-4 lg:sticky lg:top-4">
        <h3 className={sectionTitle}>{t.summary}</h3>
        <ul className="flex flex-col gap-2 text-sm">
          {items.map((item) => (
            <li key={item.id} className="flex justify-between gap-2">
              <span>
                {item.name} × {item.quantity}
              </span>
              <NPRAmount value={item.price * item.quantity} />
            </li>
          ))}
        </ul>
        <dl className="grid grid-cols-[1fr_auto] gap-y-1 border-t pt-3 text-sm">
          <dt className="text-muted-foreground">{t.subtotal}</dt>
          <dd className="text-end">
            <NPRAmount value={subtotal} />
          </dd>
          <dt className="text-muted-foreground">{t.fee}</dt>
          <dd className="text-end">
            {fee === null ? (
              <span className="text-xs text-muted-foreground">{t.chooseDistrict}</span>
            ) : (
              <NPRAmount value={fee} />
            )}
          </dd>
          <dt className="pt-2 font-semibold">{t.total}</dt>
          <dd className="pt-2 text-end font-semibold">
            <NPRAmount value={total} />
          </dd>
        </dl>
        <button
          type="submit"
          disabled={busy}
          className="h-10 cursor-pointer rounded-md bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-60"
        >
          {t.place}
        </button>
      </aside>
    </form>
  )
}
