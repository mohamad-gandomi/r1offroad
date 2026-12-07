"use client"

import React, { useState } from "react"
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

export default function CheckoutPage() {
  const router = useRouter()
  const { subtotal, totalSavings, items, clearCart, couponCode, couponDiscountPercent, couponSavings, finalPayable } = useCart()
  const { selectedAddress, user, isLoggedIn } = useAuth()

  type PaymentType = "instore" | "card" | "torob" | "gateway" | "snapp"
  const [paymentMethod, setPaymentMethod] = useState<PaymentType>("gateway")
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)
  const [guestPhone, setGuestPhone] = useState("")
  const [guestName, setGuestName] = useState("")
  const [receiptUploaded, setReceiptUploaded] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [cardCopied, setCardCopied] = useState(false)

  const CARD_NUMBER = "6037-9975-1234-5678"
  const handleCopyCard = () => {
    navigator.clipboard.writeText(CARD_NUMBER.replace(/-/g, ""))
    setCardCopied(true)
    setTimeout(() => setCardCopied(false), 2000)
  }

  const activeAddressText =
    selectedAddress?.address ||
    "تهران، نیاوران، بلوار باهنر، پلاک ۲۸، واحد ۴ (آدرس نمونه)"
  const activeAddressTitle = selectedAddress?.title || "آدرس تحویل منتخب"

  const payableAmount = finalPayable > 0 ? finalPayable : subtotal

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (submitting) return
    setSubmitting(true)

    let orderId = "R1-" + Math.floor(100000 + Math.random() * 900000)
    let resolvedAmount = payableAmount

    try {
      const pccProducts = await fetchPccProducts()
      const orderItems = items
        .map((item) => {
          const matched = pccProducts.find(
            (p) => p.id === item.product.id || p.slug === item.product.slug
          )
          return matched?.pccId ? { productId: matched.pccId, quantity: item.quantity } : null
        })
        .filter((x): x is { productId: string; quantity: number } => x !== null)

      if (orderItems.length > 0) {
        const customerName = isLoggedIn
          ? `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "مشتری آروان آفرود"
          : guestName.trim() || "مشتری میهمان"
        const customerPhone = latinDigits(
          isLoggedIn ? user?.phone || "09121234567" : guestPhone || "09121234567"
        )
        const methodMap: Record<PaymentType, string> = {
          gateway: "ZARINPAL",
          card: "CARD_TO_CARD",
          instore: "CASH_ON_DELIVERY",
          snapp: "ZARINPAL",
          torob: "ZARINPAL",
        }
        const storedAuth = typeof window !== "undefined" ? localStorage.getItem("r1offroad_auth") : null
        const token = storedAuth ? JSON.parse(storedAuth)?.pccToken : undefined

        const created = await pccRequest<{ orderNumber?: string; totalAmount?: number | string }>(
          "/orders",
          {
            method: "POST",
            body: JSON.stringify({
              customerName,
              customerPhone,
              items: orderItems,
              ...(couponCode ? { couponCode } : {}),
              paymentMethod: methodMap[paymentMethod] || "ZARINPAL",
              shippingAddress: {
                recipientName: selectedAddress?.recipientName || customerName,
                phone: latinDigits(selectedAddress?.recipientPhone || customerPhone),
                street: activeAddressText,
                city: "تهران",
                province: "تهران",
                postalCode: selectedAddress?.postalCode || "1968613111",
                country: "Iran",
              },
            }),
          },
          token
        )
        if (created?.orderNumber) orderId = created.orderNumber
        if (created?.totalAmount) resolvedAmount = Number(created.totalAmount)
      }
    } catch {
      // Fallback to local order confirmation if PCC is unreachable
    } finally {
      if (typeof window !== "undefined") {
        const customerName = isLoggedIn
          ? `${user?.firstName || ""} ${user?.lastName || ""}`.trim() || "مشتری آروان آفرود"
          : guestName.trim() || "مشتری میهمان"
        const customerPhone = isLoggedIn ? user?.phone || "۰۹۱۲۱۲۳۴۵۶۷" : guestPhone || "۰۹۱۲۱۲۳۴۵۶۷"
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
      setSubmitting(false)
      clearCart()
      router.push(`/checkout/success?id=${orderId}&amount=${resolvedAmount}&method=${paymentMethod}`)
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
            <label className="flex items-center justify-between cursor-pointer">
              <div className="flex items-center gap-2.5">
                <div className="w-4 h-4 rounded-full border-4 border-red-600 bg-white dark:bg-zinc-900"></div>
                <div>
                  <span className="text-[12px] font-bold text-slate-800 dark:text-zinc-100 block">
                    ارسال تخصصی تجهیزات (تیپاکس / باربری سنگین / چاپار)
                  </span>
                  <span className="text-[10px] text-slate-400 dark:text-zinc-500">بسته‌بندی ایمن ضدضربه تجهیزات آفرودی</span>
                </div>
              </div>
              <span className="text-[10.5px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2.5 py-1 rounded-md border border-emerald-200 dark:border-emerald-800/50">
                {subtotal > 15000000 ? "ارسال رایگان" : "پس‌کرایه طبق بارنامه"}
              </span>
            </label>
          </div>
        </div>

        {/* 3. شیوه‌های پرداخت */}
        <div className="space-y-1.5">
          <span className="text-[11px] text-slate-500 dark:text-zinc-400 font-bold px-1">انتخاب شیوه پرداخت (۵ روش فعال)</span>
          <div className="grid grid-cols-3 gap-2">
            {/* 1. درگاه مستقیم اینترنتی */}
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
              <span className="text-[8.5px] text-slate-400 dark:text-zinc-500">شاپرک / شتاب</span>
            </button>

            {/* 2. اسنپ‌پی اقساطی */}
            <button
              type="button"
              onClick={() => setPaymentMethod("snapp")}
              className={`p-2.5 rounded-xl border text-center transition-all flex flex-col items-center justify-center gap-1 ${
                paymentMethod === "snapp"
                  ? "bg-red-50 dark:bg-red-950/30 border-red-600 text-zinc-900 dark:text-zinc-100 shadow-xs"
                  : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700"
              }`}
            >
              <Zap className={`w-4 h-4 ${paymentMethod === "snapp" ? "text-red-600" : "text-slate-400 dark:text-zinc-500"}`} />
              <span className="text-[10.5px] font-bold block">اسنپ‌پی اقساطی</span>
              <span className="text-[8.5px] text-slate-400 dark:text-zinc-500">۴ قسطه بدون سود</span>
            </button>

            {/* 3. کارت به کارت */}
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

            {/* 4. ترب‌پی */}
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
              <span className="text-[10.5px] font-bold block">ترب پی (Torob)</span>
              <span className="text-[8.5px] text-slate-400 dark:text-zinc-500">درگاه امن خرید ترب</span>
            </button>

            {/* 5. درب مغازه (حضوری) */}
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
          </div>

          {/* Card to Card Receipt Upload Box */}
          {paymentMethod === "card" && (
            <div className="rounded-xl border border-dashed border-red-600 bg-red-50 dark:bg-red-950/30 p-3 space-y-2.5 mt-2">
              <div className="text-[11px] text-slate-800 dark:text-zinc-200 leading-relaxed space-y-1.5">
                <strong>اطلاعات حساب جهت واریز:</strong>
                <div className="flex items-center justify-between gap-2 bg-white dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl px-3 py-2">
                  <span className="text-[12px] font-num font-bold text-zinc-900 dark:text-zinc-100 tracking-wider" dir="ltr">
                    {toPersianDigits(CARD_NUMBER)}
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
                <div className="text-[10.5px] text-slate-500 dark:text-zinc-400">به نام حسام عبوسی — بانک ملی</div>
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

          {/* SnappPay Breakdown */}
          {paymentMethod === "snapp" && (
            <div className="rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/70 dark:bg-amber-950/30 p-3 text-[11px] text-slate-800 dark:text-zinc-200 space-y-1 mt-2">
              <div className="font-bold text-amber-900 dark:text-amber-400 flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 fill-amber-600 text-amber-600" />
                <span>برنامه اقساط ۴ ماهه اسنپ‌پی:</span>
              </div>
              <div className="grid grid-cols-2 gap-1 text-[10.5px] pt-1">
                <div>قسط اول امروز: <strong>{formatPrice(installmentAmount)} تومان</strong></div>
                <div>۳ قسط ماهانه: <strong>{formatPrice(installmentAmount)} تومان</strong></div>
              </div>
            </div>
          )}
        </div>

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
            <span>مبلغ قابل پرداخت</span>
            <span className="text-red-600 text-sm font-extrabold">{formatPrice(payableAmount)} تومان</span>
          </div>
        </div>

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
