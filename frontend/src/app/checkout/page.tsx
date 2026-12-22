"use client"

import React, { useState, useEffect, useRef } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"
import { AddressModal } from "@/components/home/AddressModal"
import { formatPrice, toPersianDigits } from "@/lib/utils"
import { pccRequest, latinDigits } from "@/lib/pcc"
import { fetchPccProducts } from "@/lib/pcc-catalog"
import {
  ArrowRight,
  ArrowLeft,
  MapPin,
  Truck,
  CreditCard,
  Banknote,
  ShieldCheck,
  Store,
  Zap,
  ShoppingBag,
  Upload,
  CheckCircle2,
  Copy,
  Check,
} from "lucide-react"

function generateIdempotencyKey(): string {
  const bytes = new Uint8Array(32)
  crypto.getRandomValues(bytes)
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")
}

export default function CheckoutPage() {
  const router = useRouter()
  const { subtotal, totalSavings, items, clearCart, couponCode, couponDiscountPercent, couponSavings, finalPayable } = useCart()
  const { selectedAddress, user, isLoggedIn } = useAuth()

  type PaymentType = "instore" | "cod" | "card" | "torob" | "gateway"
  const [paymentMethod, setPaymentMethod] = useState<PaymentType>("gateway")
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)
  const [guestPhone, setGuestPhone] = useState("")
  const [guestName, setGuestName] = useState("")
  const [receiptUploaded, setReceiptUploaded] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [cardCopied, setCardCopied] = useState(false)
  const [checkoutError, setCheckoutError] = useState<string | null>(null)
  const [onlineGateway, setOnlineGateway] = useState<string>("SAMAN")
  const [onlineGatewayLabel, setOnlineGatewayLabel] = useState<string>("درگاه بانکی / شاپرک")
  const [hasOnlineGateway, setHasOnlineGateway] = useState(false)
  const [bankTransferInfo, setBankTransferInfo] = useState<{ active: boolean; cardNumber: string; cardholder: string }>({
    active: false,
    cardNumber: "",
    cardholder: "",
  })
  const [instoreInfo, setInstoreInfo] = useState<{ active: boolean; pickupAddress: string }>({
    active: false,
    pickupAddress: "",
  })
  const [codActive, setCodActive] = useState(false)
  const [torobpayEligible, setTorobpayEligible] = useState<{ eligible: boolean; title?: string; description?: string }>({ eligible: false })
  const [torobpayActive, setTorobpayActive] = useState(false)
  const idempotencyRef = useRef<{ payload: string; key: string } | null>(null)

  useEffect(() => {
    pccRequest<
      Array<{
        id: string
        name?: string
        type: string
        isActive: boolean
        cardNumber?: string
        cardholder?: string
        pickupAddress?: string
      }>
    >("/payments/gateways")
      .then((list) => {
        if (!Array.isArray(list)) return
        const preferred =
          list.find((g) => g.id === "SAMAN" && g.isActive) ||
          list.find((g) => g.id === "ZIBAL" && g.isActive) ||
          list.find((g) => g.id === "ZARINPAL" && g.isActive)
        setHasOnlineGateway(Boolean(preferred))
        if (preferred) {
          setOnlineGateway(preferred.id)
          setOnlineGatewayLabel(preferred.name || "درگاه بانکی / شاپرک")
        }

        const bank = list.find((g) => g.id === "BANK_TRANSFER" && g.isActive)
        setBankTransferInfo({
          active: Boolean(bank),
          cardNumber: bank?.cardNumber || "",
          cardholder: bank?.cardholder || "",
        })

        const pickup = list.find((g) => g.id === "PAY_ON_PICKUP" && g.isActive)
        const cod = list.find((g) => g.id === "CASH_ON_DELIVERY" && g.isActive)
        setInstoreInfo({
          active: Boolean(pickup),
          pickupAddress: pickup?.pickupAddress || "",
        })
        setCodActive(Boolean(cod))

        const hasTorob = list.some((g) => g.id === "TOROBPAY" && g.isActive)
        setTorobpayActive(hasTorob)

        if (!preferred) {
          if (bank) setPaymentMethod("card")
          else if (pickup) setPaymentMethod("instore")
          else if (cod) setPaymentMethod("cod")
          else if (hasTorob) setPaymentMethod("torob")
        }
      })
      .catch(() => {
        // Keep defaults if gateways endpoint is unreachable
      })
  }, [])

  const rawCardDigits = bankTransferInfo.cardNumber.replace(/\D/g, "")
  const formattedCardNumber = rawCardDigits
    ? rawCardDigits.replace(/(.{4})/g, "$1-").replace(/-$/, "")
    : ""
  const handleCopyCard = () => {
    if (!rawCardDigits) return
    navigator.clipboard.writeText(rawCardDigits)
    setCardCopied(true)
    setTimeout(() => setCardCopied(false), 2000)
  }

  const activeAddressText =
    selectedAddress?.address ||
    (paymentMethod === "instore"
      ? instoreInfo.pickupAddress || "تحویل حضوری در فروشگاه آروان آفرود"
      : "هنوز آدرسی انتخاب نشده است")
  const activeAddressTitle =
    selectedAddress?.title ||
    (paymentMethod === "instore" ? "تحویل حضوری" : "نشانی تحویل")

  const payableAmount = finalPayable > 0 ? finalPayable : subtotal

  useEffect(() => {
    if (!torobpayActive || payableAmount <= 0) {
      setTorobpayEligible({ eligible: false })
      return
    }
    let active = true
    pccRequest<{ eligible?: boolean; title?: string; description?: string }>(
      `/payments/torobpay/eligible?amount=${Math.round(payableAmount)}`
    )
      .then((res) => {
        if (!active) return
        setTorobpayEligible({
          eligible: res?.eligible === true,
          title: res?.title,
          description: res?.description,
        })
      })
      .catch(() => {
        if (active) setTorobpayEligible({ eligible: false })
      })
    return () => {
      active = false
    }
  }, [torobpayActive, payableAmount])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setCheckoutError(null)

    const resolvedName = (
      isLoggedIn
        ? `${user?.firstName || ""} ${user?.lastName || ""}`.trim()
        : guestName.trim()
    )
    const resolvedPhone = latinDigits(
      isLoggedIn ? user?.phone || "" : guestPhone || ""
    ).replace(/\s+/g, "")

    if (!resolvedName || resolvedName.toLowerCase() === "customer") {
      setCheckoutError(
        isLoggedIn
          ? "لطفاً نام و نام خانوادگی خود را در بخش اطلاعات کاربری تکمیل کنید."
          : "لطفاً نام و نام خانوادگی تحویل‌گیرنده را وارد کنید."
      )
      return
    }
    if (!/^09\d{9}$/.test(resolvedPhone)) {
      setCheckoutError("لطفاً شماره موبایل معتبر ۱۱ رقمی (شروع با ۰۹) وارد کنید.")
      return
    }

    setSubmitting(true)

    let orderId = "R1-" + Math.floor(100000 + Math.random() * 900000)
    let resolvedAmount = payableAmount
    let redirectUrlToGateway: string | null = null

    try {
      const pccProducts = await fetchPccProducts()
      const orderItems = items
        .map((item) => {
          const matched = pccProducts.find(
            (p) => p.id === item.product.id || p.slug === item.product.slug
          )
          if (!matched?.pccId) return null
          const pccVariants = (matched.variants || []).filter((v) => Boolean(v.pccVariantId))
          const matchedVariant =
            (item.variantId &&
              pccVariants.find((v) => v.pccVariantId === item.variantId || v.id === item.variantId)) ||
            (matched.pccProductType && matched.pccProductType !== "SIMPLE" ? pccVariants[0] : undefined)
          if (matchedVariant?.pccVariantId) {
            return {
              productId: matched.pccId,
              variantId: matchedVariant.pccVariantId,
              quantity: item.quantity,
            }
          }
          return { productId: matched.pccId, quantity: item.quantity }
        })
        .filter((x): x is { productId: string; variantId?: string; quantity: number } => x !== null)

      if (orderItems.length > 0) {
        const customerName = resolvedName
        const customerPhone = resolvedPhone
        const methodMap: Record<PaymentType, string> = {
          gateway: onlineGateway,
          card: "BANK_TRANSFER",
          instore: "PAY_ON_PICKUP",
          cod: "CASH_ON_DELIVERY",
          torob: "TOROBPAY",
        }
        const selectedGateway = methodMap[paymentMethod] || onlineGateway
        const storedAuth = typeof window !== "undefined" ? localStorage.getItem("r1offroad_auth") : null
        const token = storedAuth ? JSON.parse(storedAuth)?.pccToken : undefined

        const payload = JSON.stringify({
          customerName,
          customerPhone,
          items: orderItems,
          ...(couponCode ? { couponCode } : {}),
          paymentMethod: selectedGateway,
          shippingAddress: {
            recipientName: selectedAddress?.recipientName || customerName,
            phone: latinDigits(selectedAddress?.recipientPhone || customerPhone),
            street: activeAddressText,
            city: "تهران",
            province: "تهران",
            postalCode: selectedAddress?.postalCode || "1968613111",
            country: "Iran",
          },
        })
        const idempotencyKey =
          idempotencyRef.current?.payload === payload
            ? idempotencyRef.current.key
            : generateIdempotencyKey()
        idempotencyRef.current = { payload, key: idempotencyKey }

        const created = await pccRequest<{
          id?: string
          orderNumber?: string
          totalAmount?: number | string
          guestPayment?: { token: string } | null
        }>(
          "/orders",
          {
            method: "POST",
            headers: { "Idempotency-Key": idempotencyKey },
            body: payload,
          },
          token
        )
        if (created?.orderNumber) orderId = created.orderNumber
        if (created?.totalAmount) resolvedAmount = Number(created.totalAmount)

        if (created?.id && ["SAMAN", "TOROBPAY", "ZARINPAL", "ZIBAL"].includes(selectedGateway)) {
          const initiated = await pccRequest<{
            success: boolean
            paymentUrl?: string
            errorMessage?: string
          }>(
            "/payments/initiate",
            {
              method: "POST",
              headers: created.guestPayment?.token
                ? { "X-Order-Payment-Token": created.guestPayment.token }
                : undefined,
              body: JSON.stringify({
                orderId: created.id,
                gateway: selectedGateway,
              }),
            },
            token
          )
          if (!initiated?.success || !initiated?.paymentUrl) {
            throw new Error(initiated?.errorMessage || "خطا در اتصال به درگاه پرداخت بانکی")
          }
          redirectUrlToGateway = initiated.paymentUrl
        }
      }

      if (typeof window !== "undefined") {
        const customerName = resolvedName
        const customerPhone = resolvedPhone
        sessionStorage.setItem(
          "r1offroad_last_order",
          JSON.stringify({
            orderId,
            createdAt: new Date().toISOString(),
            customerName,
            customerPhone,
            address: activeAddressText,
            paymentMethod,
            items: items.map((i) => ({
              id: i.product.id,
              title: i.product.title,
              quantity: i.quantity,
              unitPrice: i.product.discountPercent
                ? Math.round(i.product.basePrice * (1 - i.product.discountPercent / 100))
                : i.product.basePrice,
            })),
            subtotal,
            totalSavings,
            couponCode,
            couponSavings,
            totalPayable: resolvedAmount,
          })
        )
      }

      clearCart()
      if (redirectUrlToGateway && typeof window !== "undefined") {
        window.location.href = redirectUrlToGateway
        return
      }
      router.push(`/checkout/success?id=${orderId}&amount=${resolvedAmount}&method=${paymentMethod}`)
    } catch (err) {
      setCheckoutError(err instanceof Error ? err.message : "خطا در ثبت سفارش یا اتصال به درگاه پرداخت")
    } finally {
      setSubmitting(false)
    }
  }

  const installmentAmount = Math.round(payableAmount / 4)

  return (
    <div className="space-y-3.5 pb-24">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-zinc-800">
        <Link
          href="/cart"
          className="w-8 h-8 rounded-xl border border-slate-200 dark:border-zinc-800 flex items-center justify-center text-slate-600 dark:text-zinc-400 hover:bg-slate-50 dark:hover:bg-zinc-800"
        >
          <ArrowRight className="w-4 h-4" />
        </Link>
        <h1 className="text-[14px] font-black text-slate-900 dark:text-zinc-100">تکمیل و پرداخت سفارش</h1>
        <div className="w-8 h-8"></div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Guest Info (If not logged in) */}
        {!isLoggedIn && (
          <div className="rounded-[18px] border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/30 p-3.5 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">خرید سریع به عنوان میهمان</span>
              <Link href="/auth/login" className="text-[11px] text-red-600 font-bold hover:underline">
                ورود به حساب
              </Link>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                placeholder="نام و نام خانوادگی تحویل‌گیرنده"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                required
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 outline-none focus:border-red-600"
              />
              <input
                type="tel"
                placeholder="شماره تماس (جهت پیامک رهگیری)"
                value={guestPhone}
                onChange={(e) => setGuestPhone(e.target.value)}
                required
                dir="ltr"
                className="w-full text-xs p-2.5 rounded-xl border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 text-slate-900 dark:text-zinc-100 outline-none focus:border-red-600 text-right"
              />
            </div>
          </div>
        )}

        {/* 1. آدرس تحویل */}
        <div className="space-y-1">
          <span className="text-[11px] text-slate-400 dark:text-zinc-500 font-medium px-1">نشانی تحویل کالا</span>
          <div className="rounded-[16px] border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 flex items-center justify-between shadow-2xs">
            <div className="flex items-start gap-2.5 min-w-0">
              <MapPin className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
              <div className="min-w-0">
                <span className="text-[12px] font-bold text-slate-800 dark:text-zinc-100 block truncate">
                  {activeAddressTitle}
                </span>
                <p className="text-[10.5px] text-slate-500 dark:text-zinc-400 mt-0.5 leading-relaxed truncate">
                  {activeAddressText}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsAddressModalOpen(true)}
              className="text-[11px] font-bold text-red-600 shrink-0 hover:underline mr-2"
            >
              تغییر آدرس
            </button>
          </div>
        </div>

        {/* 2. روش ارسال */}
        <div className="space-y-1">
          <span className="text-[11px] text-slate-400 dark:text-zinc-500 font-medium px-1">شیوه ارسال مرسوله</span>
          <div className="rounded-[16px] border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3 shadow-2xs">
            <label className="flex items-center justify-between gap-2.5 cursor-pointer">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-4 h-4 shrink-0 rounded-full border-4 border-red-600 bg-white dark:bg-zinc-900"></div>
                <div className="min-w-0">
                  <span className="text-[12px] font-bold text-slate-800 dark:text-zinc-100 block leading-snug">
                    ارسال تخصصی تجهیزات آفرودی
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-zinc-500 block leading-snug">
                    تیپاکس، باربری سنگین یا چاپار • بسته‌بندی ایمن ضدضربه
                  </span>
                </div>
              </div>
              <span className="text-[10.5px] font-bold whitespace-nowrap shrink-0 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-800/50">
                {subtotal > 15000000 ? "ارسال رایگان" : "پس‌کرایه طبق بارنامه"}
              </span>
            </label>
          </div>
        </div>

        {/* 3. شیوه‌های پرداخت */}
        {(() => {
          const showTorob = torobpayActive && torobpayEligible.eligible
          const activeMethodsCount =
            (hasOnlineGateway ? 1 : 0) +
            (bankTransferInfo.active ? 1 : 0) +
            (showTorob ? 1 : 0) +
            (instoreInfo.active ? 1 : 0) +
            (codActive ? 1 : 0)
          return (
        <div className="space-y-1.5">
          <span className="text-[11px] text-slate-500 dark:text-zinc-400 font-bold px-1">
            انتخاب شیوه پرداخت ({toPersianDigits(activeMethodsCount)} روش فعال)
          </span>
          <div className="grid grid-cols-3 gap-2">
            {/* 1. درگاه مستقیم اینترنتی */}
            {hasOnlineGateway && (
              <button
                type="button"
                onClick={() => setPaymentMethod("gateway")}
                className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                  paymentMethod === "gateway"
                    ? "bg-red-50 dark:bg-red-950/30 border-red-600 text-zinc-900 dark:text-zinc-100 shadow-xs"
                    : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700"
                }`}
              >
                <ShieldCheck className={`w-4 h-4 ${paymentMethod === "gateway" ? "text-red-600" : "text-slate-400 dark:text-zinc-500"}`} />
                <span className="text-[10.5px] font-bold block">درگاه اینترنتی</span>
                <span className="text-[8.5px] text-slate-400 dark:text-zinc-500">{onlineGatewayLabel}</span>
              </button>
            )}

            {/* 2. کارت به کارت */}
            {bankTransferInfo.active && (
              <button
                type="button"
                onClick={() => setPaymentMethod("card")}
                className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                  paymentMethod === "card"
                    ? "bg-red-50 dark:bg-red-950/30 border-red-600 text-zinc-900 dark:text-zinc-100 shadow-xs"
                    : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700"
                }`}
              >
                <CreditCard className={`w-4 h-4 ${paymentMethod === "card" ? "text-red-600" : "text-slate-400 dark:text-zinc-500"}`} />
                <span className="text-[10.5px] font-bold block">کارت به کارت</span>
                <span className="text-[8.5px] text-slate-400 dark:text-zinc-500">ارسال تصویر فیش</span>
              </button>
            )}

            {/* 3. ترب‌پی */}
            {showTorob && (
              <button
                type="button"
                onClick={() => setPaymentMethod("torob")}
                className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                  paymentMethod === "torob"
                    ? "bg-red-50 dark:bg-red-950/30 border-red-600 text-zinc-900 dark:text-zinc-100 shadow-xs"
                    : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700"
                }`}
              >
                <ShoppingBag className={`w-4 h-4 ${paymentMethod === "torob" ? "text-red-600" : "text-slate-400 dark:text-zinc-500"}`} />
                <span className="text-[10.5px] font-bold block">ترب‌پی (TorobPay)</span>
                <span className="text-[8.5px] text-slate-400 dark:text-zinc-500">
                  {torobpayEligible.title || "پرداخت اقساطی با ترب‌پی"}
                </span>
              </button>
            )}

            {/* 4. درب مغازه (حضوری) */}
            {instoreInfo.active && (
              <button
                type="button"
                onClick={() => setPaymentMethod("instore")}
                className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                  paymentMethod === "instore"
                    ? "bg-red-50 dark:bg-red-950/30 border-red-600 text-zinc-900 dark:text-zinc-100 shadow-xs"
                    : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700"
                }`}
              >
                <Store className={`w-4 h-4 ${paymentMethod === "instore" ? "text-red-600" : "text-slate-400 dark:text-zinc-500"}`} />
                <span className="text-[10.5px] font-bold block">درب مغازه</span>
                <span className="text-[8.5px] text-slate-400 dark:text-zinc-500">تحویل در فروشگاه</span>
              </button>
            )}

            {/* 5. پرداخت در محل */}
            {codActive && (
              <button
                type="button"
                onClick={() => setPaymentMethod("cod")}
                className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                  paymentMethod === "cod"
                    ? "bg-red-50 dark:bg-red-950/30 border-red-600 text-zinc-900 dark:text-zinc-100 shadow-xs"
                    : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700"
                }`}
              >
                <Truck className={`w-4 h-4 ${paymentMethod === "cod" ? "text-red-600" : "text-slate-400 dark:text-zinc-500"}`} />
                <span className="text-[10.5px] font-bold block">پرداخت در محل</span>
                <span className="text-[8.5px] text-slate-400 dark:text-zinc-500">هنگام تحویل سفارش</span>
              </button>
            )}
          </div>

          {/* Card to Card Receipt Upload Box */}
          {paymentMethod === "card" && bankTransferInfo.active && (
            <div className="rounded-xl border border-dashed border-red-600 bg-red-50 dark:bg-red-950/30 p-3 space-y-2.5 mt-2">
              <div className="text-[11px] text-slate-800 dark:text-zinc-200 leading-relaxed space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <strong>اطلاعات حساب جهت واریز:</strong>
                  {bankTransferInfo.cardholder && (
                    <span className="text-[10.5px] text-slate-600 dark:text-zinc-400">
                      به نام: {bankTransferInfo.cardholder}
                    </span>
                  )}
                </div>
                {formattedCardNumber ? (
                  <div className="flex items-center justify-between gap-2 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-2">
                    <span className="text-[12px] font-num font-bold text-zinc-900 dark:text-zinc-100 tracking-wider" dir="ltr">
                      {toPersianDigits(formattedCardNumber)}
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyCard}
                      className="text-[10.5px] font-bold px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-700 text-white flex items-center gap-1 transition-colors shrink-0"
                    >
                      {cardCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{cardCopied ? "کپی شد" : "کپی شماره کارت"}</span>
                    </button>
                  </div>
                ) : (
                  <p className="text-[10.5px] text-amber-600 dark:text-amber-400">
                    شماره کارت مقصد هنوز در تنظیمات پرداخت پنل مدیریت ثبت نشده است.
                  </p>
                )}
              </div>
              <label className="block border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 rounded-lg p-2.5 text-center cursor-pointer hover:border-red-600 transition-colors">
                <input
                  type="file"
                  accept="image/*"
                  onChange={() => setReceiptUploaded(true)}
                  className="hidden"
                />
                <div className="flex items-center justify-center gap-1.5 text-xs text-slate-600 dark:text-zinc-300 font-bold">
                  {receiptUploaded ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                      <span className="text-emerald-700 dark:text-emerald-400">تصویر فیش بارگذاری شد</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-4 h-4 text-red-600" />
                      <span>بارگذاری تصویر فیش واریزی</span>
                    </>
                  )}
                </div>
              </label>
            </div>
          )}
          {/* TorobPay 4-Installment Breakdown */}
          {paymentMethod === "torob" && showTorob && (
            <div className="rounded-xl border border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/70 dark:bg-emerald-950/30 p-3 text-[11px] text-slate-800 dark:text-zinc-200 space-y-1.5 mt-2">
              <div className="font-bold text-emerald-800 dark:text-emerald-400 flex items-center gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                <span>برنامه پرداخت اقساطی ۴ ماهه ترب‌پی:</span>
              </div>
              <div className="grid grid-cols-2 gap-2 text-[10.5px] pt-1">
                <div className="bg-white/80 dark:bg-zinc-900/70 rounded-lg px-2.5 py-1.5 border border-emerald-200/60 dark:border-emerald-800/40">
                  <span className="text-slate-500 dark:text-zinc-400 block">قسط اول (پرداخت امروز)</span>
                  <strong className="text-emerald-700 dark:text-emerald-400 text-[11.5px]">
                    {formatPrice(Math.round(payableAmount / 4))} تومان
                  </strong>
                </div>
                <div className="bg-white/80 dark:bg-zinc-900/70 rounded-lg px-2.5 py-1.5 border border-emerald-200/60 dark:border-emerald-800/40">
                  <span className="text-slate-500 dark:text-zinc-400 block">۳ قسط ماهانه بعدی</span>
                  <strong className="text-slate-800 dark:text-zinc-100 text-[11.5px]">
                    هر قسط {formatPrice(Math.round(payableAmount / 4))} تومان
                  </strong>
                </div>
              </div>
            </div>
          )}
        </div>
          )
        })()}

        {/* 4. خلاصه سفارش */}
        <div className="rounded-[16px] border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-3.5 space-y-2 text-xs shadow-2xs">
          <h4 className="text-[12.5px] font-black text-slate-900 dark:text-zinc-100 pb-1">فاکتور نهایی</h4>

          <div className="flex justify-between text-slate-600 dark:text-zinc-300 text-[11.5px]">
            <span>مجموع اقلام</span>
            <span>{formatPrice(subtotal + totalSavings)} تومان</span>
          </div>

          {totalSavings > 0 && (
            <div className="flex justify-between text-red-600 font-bold text-[11px] bg-red-50 dark:bg-red-950/20 p-1.5 rounded-lg">
              <span>تخفیف ویژه کالاها</span>
              <span>- {formatPrice(totalSavings)} تومان</span>
            </div>
          )}

          {couponSavings > 0 && (
            <div className="flex justify-between text-emerald-600 font-bold text-[11px] bg-emerald-50 dark:bg-emerald-950/20 p-1.5 rounded-lg">
              <span>کد تخفیف ({couponCode} ٪{couponDiscountPercent})</span>
              <span>- {formatPrice(couponSavings)} تومان</span>
            </div>
          )}

          <div className="flex justify-between text-slate-500 dark:text-zinc-400 text-[11px]">
            <span>بسته‌بندی تخصصی آفرود</span>
            <span className="text-emerald-600 font-bold">رایگان</span>
          </div>

          <div className="flex justify-between text-slate-900 dark:text-zinc-100 font-black text-[13px] pt-2 border-t border-slate-100 dark:border-zinc-800">
            <span>{paymentMethod === "torob" ? "مبلغ کل سفارش (۴ قسط)" : "مبلغ قابل پرداخت"}</span>
            <span className="text-red-600 text-sm font-extrabold">{formatPrice(payableAmount)} تومان</span>
          </div>
          {paymentMethod === "torob" && (
            <div className="flex justify-between items-center text-emerald-600 dark:text-emerald-400 font-bold text-[12px] pt-1">
              <span>قسط اول (پرداخت آنلاین امروز)</span>
              <span>{formatPrice(Math.round(payableAmount / 4))} تومان</span>
            </div>
          )}
        </div>

        {checkoutError && (
          <div className="rounded-xl border border-red-300 dark:border-red-800 bg-red-50 dark:bg-red-950/40 px-3.5 py-2.5 text-xs text-red-700 dark:text-red-300 font-medium">
            {checkoutError}
          </div>
        )}

        {/* Bottom Sticky Action Bar */}
        <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pointer-events-none">
          <div className="w-full max-w-app bg-white/95 dark:bg-zinc-900/95 backdrop-blur-md border-t border-slate-200 dark:border-zinc-800 p-2.5 px-3 flex items-center justify-between shadow-lg pointer-events-auto">
            <div className="text-right">
              <span className="text-[10px] text-slate-400 dark:text-zinc-500 block">مبلغ نهایی</span>
              <span className="font-display font-black text-[15px] text-zinc-900 dark:text-zinc-100">
                {formatPrice(payableAmount)} <span className="text-[10px] font-normal text-slate-500 dark:text-zinc-400">تومان</span>
              </span>
            </div>

            <button
              type="submit"
              className="bg-red-600 hover:bg-red-700 text-white text-[12px] font-bold px-6 py-2.5 rounded-xl shadow-xs transition-all active:scale-95 flex items-center gap-1.5"
            >
              <span>تایید و پرداخت سفارش</span>
              <ArrowLeft className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </form>

      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
      />
    </div>
  )
}
