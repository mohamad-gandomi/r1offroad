"use client"

import React, { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { useCart } from "@/context/CartContext"
import { formatPrice } from "@/lib/utils"
import { Trash2, ChevronRight, ShoppingBag, Plus, Minus, ArrowLeft, ShieldCheck, Tag, Check } from "lucide-react"

export default function CartPage() {
  const {
    items,
    updateQuantity,
    removeItem,
    subtotal,
    totalSavings,
    totalCount,
    couponCode: contextCouponCode,
    couponDiscountPercent,
    couponSavings,
    finalPayable,
    applyCoupon,
    removeCoupon,
  } = useCart()

  const [inputCoupon, setInputCoupon] = useState(contextCouponCode || "")
  const [couponError, setCouponError] = useState("")

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault()
    setCouponError("")
    const res = applyCoupon(inputCoupon)
    if (!res.success && res.message) {
      setCouponError(res.message)
    }
  }

  const handleRemoveCoupon = () => {
    removeCoupon()
    setInputCoupon("")
    setCouponError("")
  }

  const promoSavings = couponSavings
  const appliedCodeName = contextCouponCode
  const couponDiscount = couponDiscountPercent

  return (
    <div className="space-y-4 pb-28">
      {/* Top Header */}
      <div className="flex items-center justify-between py-1">
        <Link
          href="/products"
          className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors shadow-2xs"
          title="بازگشت به کاتالوگ"
        >
          <ChevronRight className="w-5 h-5" />
        </Link>
        <h1 className="text-[15px] font-black text-slate-900 dark:text-zinc-100">سبد خرید شما</h1>
        <span className="text-[11px] text-slate-500 dark:text-zinc-400 font-bold bg-slate-100 dark:bg-zinc-800 px-2.5 py-0.5 rounded-md">
          {items.length} کالا ({totalCount} عدد)
        </span>
      </div>

      {items.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-8 text-center space-y-3 shadow-2xs my-6">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-400 dark:text-zinc-500 flex items-center justify-center mx-auto">
            <ShoppingBag className="w-8 h-8" />
          </div>
          <h3 className="text-sm font-black text-slate-900 dark:text-zinc-100">سبد خرید شما خالی است</h3>
          <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-xs mx-auto leading-relaxed">
            تجهیزات مورد نظر خود را از صفحه محصولات یا کاتالوگ آفرود به سبد اضافه کنید.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-sm active:scale-95 transition-all"
          >
            <span>مشاهده کاتالوگ تجهیزات</span>
            <ArrowLeft className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <>
          {/* Items List */}
          <div className="space-y-3">
            {items.map((item) => {
              const discountedPrice = item.product.discountPercent
                ? item.product.basePrice * (1 - item.product.discountPercent / 100)
                : item.product.basePrice
              const lineTotal = discountedPrice * item.quantity

              return (
                <div
                  key={item.product.id}
                  className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-3.5 flex flex-col gap-3 shadow-2xs"
                >
                  {/* Top Row: Image on Right, Details on Left in RTL */}
                  <div className="flex items-start gap-3">
                    <Link href={`/products/${item.product.id}`} className="block shrink-0">
                      <div className="relative h-[76px] w-[76px] rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200/80 dark:border-zinc-800 overflow-hidden flex items-center justify-center p-1">
                        <Image
                          src={item.product.image}
                          alt={item.product.title}
                          width={76}
                          height={76}
                          className="h-full w-full object-cover rounded-lg"
                        />
                      </div>
                    </Link>

                    <div className="flex-1 min-w-0">
                      <h4 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 truncate">
                        {item.product.title}
                      </h4>
                      <p className="text-[10.5px] text-slate-400 dark:text-zinc-400 mt-0.5 truncate">
                        {item.product.subtitle}
                      </p>
                      <div className="text-[11.5px] text-red-600 dark:text-red-400 font-bold mt-1">
                        واحد: {formatPrice(discountedPrice)} تومان
                      </div>
                    </div>
                  </div>

                  {/* Quantity Stepper & Price Row */}
                  <div className="flex items-center justify-between border-t border-slate-100 dark:border-zinc-800/80 pt-2.5">
                    <div className="flex items-center gap-2.5">
                      <button
                        onClick={() => removeItem(item.product.id)}
                        className="text-slate-400 hover:text-red-600 dark:hover:text-red-400 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
                        title="حذف کالا"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <div className="flex items-center gap-1 bg-slate-50 dark:bg-zinc-800 border border-slate-200 dark:border-zinc-700/80 rounded-xl p-0.5">
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                          className="w-7 h-7 rounded-lg bg-white dark:bg-zinc-700 text-slate-700 dark:text-zinc-200 flex items-center justify-center text-xs font-bold hover:text-red-600 active:scale-95 shadow-xs"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-8 text-center text-xs font-black text-slate-900 dark:text-zinc-100">
                          {item.quantity}
                        </span>
                        <button
                          onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                          className="w-7 h-7 rounded-lg bg-white dark:bg-zinc-700 text-slate-700 dark:text-zinc-200 flex items-center justify-center text-xs font-bold hover:text-red-600 active:scale-95 shadow-xs"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    <div className="text-left">
                      <strong className="text-[14px] font-black text-slate-900 dark:text-zinc-100">
                        {formatPrice(lineTotal)}
                      </strong>
                      <span className="text-[10px] text-slate-500 dark:text-zinc-400 mr-1">تومان</span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          {/* Promo Code Input Section (Requested: محل وارد کردن کد تخفیف بزار) */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-3.5 shadow-2xs space-y-2.5">
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900 dark:text-zinc-100">
              <Tag className="w-4 h-4 text-red-600 dark:text-red-400" />
              <span>کد تخفیف دارید؟</span>
            </div>

            {!appliedCodeName ? (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="کد تخفیف (مثلاً OFFROAD یا R1)"
                  value={inputCoupon}
                  onChange={(e) => setInputCoupon(e.target.value)}
                  className="flex-1 h-10 px-3 text-xs bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 rounded-xl text-slate-900 dark:text-zinc-100 placeholder:text-slate-400 dark:placeholder:text-zinc-500 focus:border-red-600 outline-none uppercase font-mono tracking-wider"
                  dir="ltr"
                />
                <button
                  type="submit"
                  className="h-10 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-colors shadow-xs active:scale-95"
                >
                  اعمال کد
                </button>
              </form>
            ) : (
              <div className="flex items-center justify-between bg-emerald-500/10 border border-emerald-500/20 p-2.5 rounded-xl text-xs">
                <div className="flex items-center gap-1.5 text-emerald-600 dark:text-emerald-400 font-bold">
                  <Check className="w-4 h-4" />
                  <span>کد {appliedCodeName} با ٪{couponDiscount} تخفیف ویژه اعمال شد</span>
                </div>
                <button
                  type="button"
                  onClick={handleRemoveCoupon}
                  className="text-[11px] text-red-500 hover:underline font-bold"
                >
                  حذف کد
                </button>
              </div>
            )}

            {couponError && (
              <span className="text-[11px] text-red-500 block font-medium">
                {couponError}
              </span>
            )}
          </div>

          {/* Cart Summary Card */}
          <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-4 space-y-2.5 text-xs shadow-2xs">
            <h4 className="text-[13px] font-black text-slate-900 dark:text-zinc-100 pb-1 border-b border-slate-100 dark:border-zinc-800">
              خلاصه فاکتور
            </h4>

            <div className="flex justify-between text-slate-600 dark:text-zinc-300 text-[12px]">
              <span>مبلغ کل اقلام</span>
              <span>{formatPrice(subtotal + totalSavings)} تومان</span>
            </div>

            {totalSavings > 0 && (
              <div className="flex justify-between text-red-600 dark:text-red-400 font-bold text-[11.5px] bg-red-600/10 dark:bg-red-500/10 p-2 rounded-xl border border-red-500/20">
                <span>تخفیف کاتالوگ</span>
                <span>- {formatPrice(totalSavings)} تومان</span>
              </div>
            )}

            {promoSavings > 0 && (
              <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold text-[11.5px] bg-emerald-500/10 p-2 rounded-xl border border-emerald-500/20">
                <span>تخفیف کوپن ({appliedCodeName})</span>
                <span>- {formatPrice(promoSavings)} تومان</span>
              </div>
            )}

            <div className="flex justify-between text-slate-600 dark:text-zinc-300 text-[12px]">
              <span>هزینه بسته‌بندی و ارسال</span>
              <span className="text-emerald-600 dark:text-emerald-400 font-bold">رایگان (سفارش بالای ۵۰۰ هزار)</span>
            </div>

            <div className="border-t border-slate-100 dark:border-zinc-800 pt-2 flex justify-between items-center text-sm font-black text-slate-900 dark:text-zinc-100">
              <span>مبلغ نهایی پرداخت</span>
              <span className="text-[16px] text-red-600 dark:text-red-400 font-black">
                {formatPrice(finalPayable)} تومان
              </span>
            </div>
          </div>

          {/* Guarantee Note */}
          <div className="rounded-xl bg-slate-50 dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 p-3 flex items-center gap-2 text-xs text-slate-600 dark:text-zinc-400">
            <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>ضمانت اصالت و سلامت کلیه قطعات توسط R1 Offroad</span>
          </div>

          {/* Sticky Checkout Bar */}
          <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pointer-events-none">
            <div className="w-full max-w-app bg-white/95 dark:bg-[#0c0c0f]/95 backdrop-blur-md border-t border-slate-200 dark:border-zinc-800 p-3 px-4 flex items-center justify-between shadow-[0_-4px_25px_rgba(0,0,0,0.15)] pointer-events-auto">
              <div className="flex flex-col">
                <span className="text-[10px] text-slate-400 dark:text-zinc-500 font-medium">مبلغ قابل پرداخت</span>
                <span className="text-[16px] font-black text-slate-900 dark:text-zinc-100">
                  {formatPrice(finalPayable)}{" "}
                  <span className="text-[11px] font-normal text-slate-500 dark:text-zinc-400">تومان</span>
                </span>
              </div>

              <Link
                href="/checkout"
                className="h-11 px-6 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center gap-2"
              >
                <span>ادامه فرآیند خرید</span>
                <ArrowLeft className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  )
}
