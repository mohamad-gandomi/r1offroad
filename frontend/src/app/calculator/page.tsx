"use client"

import React, { useState } from "react"
import Link from "next/link"
import { usePccCatalog } from "@/lib/pcc-catalog"
import { formatPrice, toPersianDigits } from "@/lib/utils"
import { ArrowRight, Compass, Fuel, Droplet, Users, Calendar, Plus, CheckCircle2, ShoppingBag } from "lucide-react"
import { useCart } from "@/context/CartContext"

export default function TripCalculatorPage() {
  const { addItem } = useCart()
  const { products } = usePccCatalog()
  const [people, setPeople] = useState<number>(3)
  const [days, setDays] = useState<number>(2)
  const [terrain, setTerrain] = useState<"desert" | "mountain" | "forest">("desert")

  // Water: 4L per person per day in desert, 3L in mountain/forest + 2L buffer
  const waterMultiplier = terrain === "desert" ? 4.5 : 3.0
  const totalWaterLiters = Math.round(people * days * waterMultiplier)

  // Fuel: 20L per day of desert/dunes, 15L in mountains
  const fuelMultiplier = terrain === "desert" ? 20 : 15
  const recommendedFuelLiters = Math.round(days * fuelMultiplier)

  // Number of 20L jerry cans needed
  const jerryCansNeeded = Math.ceil(recommendedFuelLiters / 20)

  // Recommend jerry can and strap products from live catalog (no demo fallback)
  const jerryCanProduct = products.find((p) => p.category === "storage" || /گالن/.test(p.title))
  const strapProduct = products.find((p) => p.category === "recovery" || /تسمه|ریکاوری/.test(p.title))

  return (
    <div className="space-y-4 pb-20">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-zinc-800">
        <Link
          href="/"
          className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
        </Link>
        <h1 className="text-[14px] font-black text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
          <Compass className="w-4 h-4 text-red-600 dark:text-red-500" />
          <span>محاسبه‌گر تجهیزات و منابع سفر آفرود</span>
        </h1>
        <div className="w-9 h-9"></div>
      </div>

      {/* Intro Banner */}
      <div className="rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/25 p-3.5 space-y-1">
        <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 block">برآورد سریع آب، سوخت و گالن‌های مورد نیاز</span>
        <p className="text-[11px] text-slate-600 dark:text-zinc-300 leading-relaxed">
          با مشخص کردن تعداد همسفران و روزهای کمپینگ، حداقل سوخت و آب استاندارد برای سفر ایمن محاسبه می‌شود.
        </p>
      </div>

      {/* Input Parameters */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121215] p-4 space-y-3.5 shadow-2xs">
        {/* People Counter */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-red-600 dark:text-red-500" />
            <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">تعداد نفرات همسفر:</span>
          </div>
          <div className="flex items-center border border-slate-200 dark:border-zinc-800 rounded-xl bg-slate-50 dark:bg-zinc-950 p-0.5">
            <button
              onClick={() => setPeople((p) => p + 1)}
              className="w-7 h-7 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 font-bold text-sm"
            >
              +
            </button>
            <span className="text-xs font-black text-slate-900 dark:text-zinc-100 px-3 min-w-[24px] text-center font-num">
              {toPersianDigits(people)} نفر
            </span>
            <button
              onClick={() => setPeople((p) => Math.max(1, p - 1))}
              className="w-7 h-7 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 font-bold text-sm"
            >
              -
            </button>
          </div>
        </div>

        {/* Days Counter */}
        <div className="flex items-center justify-between pt-2.5 border-t border-slate-100 dark:border-zinc-800/80">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-red-600 dark:text-red-500" />
            <span className="text-xs font-bold text-slate-800 dark:text-zinc-200">مدت سفر (روز):</span>
          </div>
          <div className="flex items-center border border-slate-200 dark:border-zinc-800 rounded-xl bg-slate-50 dark:bg-zinc-950 p-0.5">
            <button
              onClick={() => setDays((d) => d + 1)}
              className="w-7 h-7 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 font-bold text-sm"
            >
              +
            </button>
            <span className="text-xs font-black text-slate-900 dark:text-zinc-100 px-3 min-w-[24px] text-center font-num">
              {toPersianDigits(days)} روز
            </span>
            <button
              onClick={() => setDays((d) => Math.max(1, d - 1))}
              className="w-7 h-7 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 font-bold text-sm"
            >
              -
            </button>
          </div>
        </div>

        {/* Terrain Selector */}
        <div className="space-y-2 pt-2.5 border-t border-slate-100 dark:border-zinc-800/80">
          <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 block">منطقه مقصد:</span>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setTerrain("desert")}
              className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all ${
                terrain === "desert"
                  ? "bg-amber-50 dark:bg-amber-950/30 border-amber-600 text-amber-900 dark:text-amber-400 shadow-2xs"
                  : "bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700"
              }`}
            >
              کویر و رمل
            </button>
            <button
              type="button"
              onClick={() => setTerrain("mountain")}
              className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all ${
                terrain === "mountain"
                  ? "bg-slate-100 dark:bg-zinc-800 border-slate-400 dark:border-zinc-600 text-zinc-900 dark:text-zinc-100 shadow-2xs"
                  : "bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700"
              }`}
            >
              کوهستان و صخره
            </button>
            <button
              type="button"
              onClick={() => setTerrain("forest")}
              className={`py-2 px-1 rounded-xl text-xs font-bold border transition-all ${
                terrain === "forest"
                  ? "bg-emerald-50 dark:bg-emerald-950/30 border-emerald-600 text-emerald-900 dark:text-emerald-400 shadow-2xs"
                  : "bg-slate-50 dark:bg-zinc-950 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-400 hover:border-slate-300 dark:hover:border-zinc-700"
              }`}
            >
              جنگل و مناطق مرطوب
            </button>
          </div>
        </div>
      </div>

      {/* Output Results */}
      <div className="grid grid-cols-2 gap-2.5">
        <div className="rounded-2xl border border-blue-200 dark:border-blue-900/50 bg-blue-50/60 dark:bg-blue-950/20 p-3.5 space-y-1 text-center">
          <Droplet className="w-5 h-5 text-blue-600 dark:text-blue-400 mx-auto" />
          <span className="text-[11px] text-slate-600 dark:text-zinc-400 font-medium block">حداقل آب شرب و مصرفی:</span>
          <strong className="text-base font-black text-blue-950 dark:text-blue-300 font-num">{toPersianDigits(totalWaterLiters)} لیتر</strong>
        </div>

        <div className="rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50/60 dark:bg-red-950/20 p-3.5 space-y-1 text-center">
          <Fuel className="w-5 h-5 text-red-600 dark:text-red-400 mx-auto" />
          <span className="text-[11px] text-slate-600 dark:text-zinc-400 font-medium block">سوخت ذخیره پیشنهادی:</span>
          <strong className="text-base font-black text-red-950 dark:text-red-300 font-num">{toPersianDigits(recommendedFuelLiters)} لیتر</strong>
        </div>
      </div>

      {/* Suggested Gear to Add */}
      <div className="space-y-2 pt-2">
        <h3 className="text-xs font-bold text-slate-900 dark:text-zinc-100">تجهیزات پیشنهادی برای این سفر:</h3>

        {jerryCanProduct && (
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121215] p-3 flex items-center justify-between gap-3 shadow-2xs">
            <div className="min-w-0">
              <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 block truncate font-num">
                {toPersianDigits(jerryCansNeeded)} عدد {jerryCanProduct.title}
              </span>
              <span className="text-[11px] text-red-600 dark:text-red-400 font-bold font-num">
                {formatPrice(jerryCanProduct.basePrice * jerryCansNeeded)} تومان
              </span>
            </div>
            <button
              onClick={() => addItem(jerryCanProduct, jerryCansNeeded)}
              className="shrink-0 h-8 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>افزودن</span>
            </button>
          </div>
        )}

        {strapProduct && (
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121215] p-3 flex items-center justify-between gap-3 shadow-2xs">
            <div className="min-w-0">
              <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 block truncate">
                {strapProduct.title}
              </span>
              <span className="text-[11px] text-red-600 dark:text-red-400 font-bold font-num">
                {formatPrice(strapProduct.basePrice)} تومان
              </span>
            </div>
            <button
              onClick={() => addItem(strapProduct, 1)}
              className="shrink-0 h-8 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center gap-1 shadow-xs transition-all active:scale-95"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>افزودن</span>
            </button>
          </div>
        )}
      </div>

      <div className="pt-2">
        <Link
          href="/cart"
          className="w-full h-11 rounded-xl bg-zinc-900 dark:bg-zinc-800 hover:bg-zinc-800 dark:hover:bg-zinc-700 border border-zinc-700 text-white text-xs font-bold flex items-center justify-center gap-2 shadow-xs transition-colors"
        >
          <ShoppingBag className="w-4 h-4 text-red-500" />
          <span>مشاهده سبد خرید و فاکتور نهایی</span>
        </Link>
      </div>
    </div>
  )
}
