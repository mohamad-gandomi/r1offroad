"use client"

import React, { useState } from "react"
import Link from "next/link"
import { Phone, MessageCircle, Send, MapPin, Clock, Search, ArrowRight, ShieldCheck, CheckCircle2 } from "lucide-react"
import { useStoreSettings } from "@/context/StoreSettingsContext"
import { toPersianDigits } from "@/lib/utils"

export default function ContactPage() {
  const { store } = useStoreSettings()
  const [trackingInput, setTrackingInput] = useState("")
  const [trackResult, setTrackResult] = useState<string | null>(null)

  const cleanPhone = (store.phone || "09155376584").replace(/[^\d]/g, "")
  const waPhone = cleanPhone.startsWith("0") ? `98${cleanPhone.slice(1)}` : cleanPhone

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault()
    if (!trackingInput.trim()) return
    setTrackResult(`استعلام با کد ${trackingInput} در وضعیت: «در حال بررسی توسط کارشناسان فنی آروان آفرود و استعلام موجودی انبار» قرار دارد. همکاران ما تا پایان ساعت کاری با شما تماس خواهند گرفت.`)
  }

  return (
    <div className="space-y-3.5 pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-zinc-800">
        <Link
          href="/"
          className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors"
        >
          <ArrowRight className="w-4 h-4" />
        </Link>
        <h1 className="text-[15px] font-black text-slate-900 dark:text-zinc-100">تماس با ما و مشاوره</h1>
        <div className="w-9 h-9"></div>
      </div>

      {/* Primary Call Box */}
      <div className="rounded-2xl bg-zinc-900 dark:bg-[#121215] border border-zinc-800 text-white p-4 shadow-sm relative overflow-hidden">
        <div className="relative z-10 space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-[10.5px] font-bold text-red-400 bg-red-600/15 border border-red-500/20 px-2.5 py-0.5 rounded-full">
              واحد فروش و مشاوره تجهیزات آفرود
            </span>
            <span className="text-[10px] text-zinc-400">پاسخگویی سریع</span>
          </div>

          <div>
            <h3 className="text-[15px] font-black leading-snug text-zinc-100">
              نیاز به راهنمایی در انتخاب تجهیزات کمپینگ و آفرود دارید؟
            </h3>
            <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
              کارشناسان فنی آروان آفرود آماده مشاوره رایگان برای انتخاب چادر سقفی، تجهیزات ریکاوری و روشنایی متناسب با خودروی شما هستند.
            </p>
          </div>

          <a
            href={`tel:${cleanPhone}`}
            className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[12px] font-bold flex items-center justify-center gap-2 shadow-xs transition-colors active:scale-95"
          >
            <Phone className="w-4 h-4" />
            <span>تماس تلفنی مستقیم:</span>
            <span dir="ltr" className="font-num tracking-wider">{toPersianDigits(store.phone)}</span>
          </a>
        </div>
      </div>

      {/* Online Channels (WhatsApp & Telegram) */}
      <div className="grid grid-cols-2 gap-2.5">
        <a
          href={`https://wa.me/${waPhone}`}
          target="_blank"
          rel="noreferrer"
          className="rounded-2xl border border-red-200 dark:border-red-900/50 bg-red-50 dark:bg-red-950/25 p-3.5 flex flex-col items-center text-center hover:bg-red-100/60 dark:hover:bg-red-950/40 transition-colors"
        >
          <div className="w-9 h-9 rounded-full bg-red-600 text-white flex items-center justify-center mb-1.5 shadow-2xs">
            <MessageCircle className="w-5 h-5" />
          </div>
          <span className="text-[12px] font-bold text-zinc-900 dark:text-zinc-100">گفتگو در واتساپ</span>
          <span className="text-[10px] text-slate-500 dark:text-zinc-400 mt-0.5">ارسال عکس و پیش‌فاکتور</span>
        </a>

        <a
          href="https://t.me/"
          target="_blank"
          rel="noreferrer"
          className="rounded-2xl border border-sky-200 dark:border-sky-900/50 bg-sky-50/60 dark:bg-sky-950/25 p-3.5 flex flex-col items-center text-center hover:bg-sky-100/60 dark:hover:bg-sky-950/40 transition-colors"
        >
          <div className="w-9 h-9 rounded-full bg-sky-500 text-white flex items-center justify-center mb-1.5 shadow-2xs">
            <Send className="w-4 h-4" />
          </div>
          <span className="text-[12px] font-bold text-sky-950 dark:text-sky-200">پشتیبانی تلگرام</span>
          <span className="text-[10px] text-sky-700 dark:text-sky-400 mt-0.5">ارسال بارنامه و کاتالوگ</span>
        </a>
      </div>

      {/* Tracking Input Card */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121215] p-3.5 space-y-2.5 shadow-2xs">
        <div className="flex items-center gap-2 text-slate-800 dark:text-zinc-100">
          <Search className="w-4 h-4 text-red-600 dark:text-red-500" />
          <h4 className="text-[12px] font-black">پیگیری سفارش یا استعلام تجهیزات</h4>
        </div>
        <p className="text-[10.5px] text-slate-500 dark:text-zinc-400">
          کد رهگیری سفارش یا شماره همراه خود را وارد کنید:
        </p>

        <form onSubmit={handleTrack} className="flex items-center gap-2">
          <input
            type="text"
            dir="ltr"
            value={trackingInput}
            onChange={(e) => setTrackingInput(e.target.value)}
            placeholder="R1-800171"
            className="flex-1 h-10 px-3 text-xs bg-slate-50 dark:bg-zinc-950 text-slate-900 dark:text-zinc-100 rounded-xl border border-slate-200 dark:border-zinc-800 outline-none focus:border-red-600 text-left font-num"
          />
          <button
            type="submit"
            className="h-10 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shrink-0 transition-colors"
          >
            پیگیری
          </button>
        </form>

        {trackResult && (
          <div className="mt-2 p-2.5 rounded-xl bg-slate-50 dark:bg-zinc-950 border border-slate-200 dark:border-zinc-800 text-[11px] text-slate-700 dark:text-zinc-300 leading-relaxed">
            {trackResult}
          </div>
        )}
      </div>

      {/* Working Hours & Shipping Notice */}
      <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121215] p-3.5 space-y-2 text-xs shadow-2xs">
        <div className="flex items-center gap-2 font-bold text-slate-800 dark:text-zinc-100 text-[12px]">
          <Clock className="w-4 h-4 text-red-600 dark:text-red-500" />
          <span>ساعات فعالیت و ارسال سفارش‌ها</span>
        </div>
        <p className="text-[11px] text-slate-500 dark:text-zinc-400 leading-relaxed font-num">
          شنبه تا چهارشنبه: ۸:۰۰ الی ۱۸:۰۰<br />
          پنج‌شنبه‌ها: ۸:۰۰ الی ۱۴:۰۰<br />
          ثبت سفارش در سایت به صورت ۲۴ ساعته فعال است.
        </p>
        <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80 flex items-center gap-2 text-[10.5px] text-zinc-900 dark:text-zinc-300">
          <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-500" />
          <span>ارسال روزانه با باربری، تیپاکس و چاپار به تمام شهرستان‌ها</span>
        </div>
      </div>
    </div>
  )
}
