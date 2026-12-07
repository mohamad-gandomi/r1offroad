"use client"

import React, { useState } from "react"
import Link from "next/link"
import { ChevronRight, ChevronDown, ShieldCheck, FileText } from "lucide-react"

interface AccordionItem {
  id: string
  title: string
  content: string
}

const TERMS_ITEMS: AccordionItem[] = [
  {
    id: "1",
    title: "خرید و ثبت سفارش تجهیزات آفرود",
    content:
      "کلیه سفارشات ثبت‌شده در وب‌اپلیکیشن آروان آفرود پس از تأیید پرداخت یا واریز وجه، به انبار مرکزی ارجاع شده و در همان روز کاری آماده‌سازی و بسته‌بندی می‌گردند. فاکتور رسمی به همراه کارت گارانتی داخل مرسوله قرار می‌گیرد.",
  },
  {
    id: "2",
    title: "تخفیف همکاری و سفارش‌های عمده",
    content:
      "برای باشگاه‌های آفرود، فروشگاه‌های لوازم کمپینگ و تیونینگ‌کاران محترم، بر اساس حجم خرید کدهای تخفیف پلکانی و شرایط ویژه همکاری در نظر گرفته شده است.",
  },
  {
    id: "3",
    title: "ارسال باربری و بسته‌بندی ضد ضربه",
    content:
      "تجهیزات حساس و سنگین نظیر چادر سقفی، یخچال‌های پرتابل و پمپ‌های باد در فوم‌های ضربه‌گیر و جعبه‌های چوبی مقاوم پالت‌بندی می‌شوند تا در طول مسیر حمل‌ونقل جاده‌ای باربری و تیپاکس هیچ‌گونه آسیبی نبینند.",
  },
  {
    id: "4",
    title: "پرداخت، گارانتی تعویض و بازگشت وجه",
    content:
      "درگاه‌های پرداخت شاپرک، کارت‌به‌کارت و پرداخت اعتباری اسنپ‌پی در سایت فعال هستند. خریداران محترم از ۷ روز ضمانت بازگشت وجه و تعویض بی‌قیدوشرط در صورت هرگونه نقص فنی اولیه برخوردارند.",
  },
]

const PRIVACY_ITEMS: AccordionItem[] = [
  {
    id: "p1",
    title: "امنیت اطلاعات کاربران",
    content:
      "اطلاعات هویتی، شماره تماس و آدرس‌های ثبت‌شده توسط شما نزد آروان آفرود محفوظ بوده و صرفاً جهت پردازش سفارشات، صدور بارنامه رسمی و هماهنگی‌های تحویل کالا استفاده خواهد شد.",
  },
  {
    id: "p2",
    title: "پیامک‌های اطلاع‌رسانی و رهگیری",
    content:
      "پیامک‌های مربوط به وضعیت ثبت سفارش، تایید حسابداری و شماره رهگیری بارنامه تیپاکس یا باربری به صورت آنی به شماره موبایل ثبت‌شده در پروفایل شما ارسال خواهد شد.",
  },
]

export default function TermsPage() {
  const [activeTab, setActiveTab] = useState<"terms" | "privacy">("terms")
  const [openIds, setOpenIds] = useState<string[]>(["1"])

  const toggle = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]))
  }

  const items = activeTab === "terms" ? TERMS_ITEMS : PRIVACY_ITEMS

  return (
    <div className="space-y-4 pb-16">
      {/* Top Header */}
      <div className="flex items-center justify-between py-1">
        <Link
          href="/account"
          className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors shadow-2xs"
          title="بازگشت به حساب"
        >
          <ChevronRight className="w-5 h-5" />
        </Link>
        <h1 className="text-[15px] font-black text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
          <FileText className="w-4.5 h-4.5 text-red-600" />
          <span>قوانین و حریم خصوصی</span>
        </h1>
        <div className="w-9 h-9" />
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-1 bg-zinc-900 p-1 rounded-2xl border border-zinc-800">
        <button
          type="button"
          onClick={() => setActiveTab("terms")}
          className={`py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === "terms"
              ? "bg-red-600 text-white shadow-xs"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          قوانین استفاده
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("privacy")}
          className={`py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === "privacy"
              ? "bg-red-600 text-white shadow-xs"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          حریم خصوصی
        </button>
      </div>

      {/* Accordion */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 divide-y divide-zinc-800 shadow-xs overflow-hidden">
        {items.map((item) => {
          const isOpen = openIds.includes(item.id)
          return (
            <div key={item.id} className="transition-colors">
              <button
                type="button"
                onClick={() => toggle(item.id)}
                className="w-full p-4 flex items-center justify-between text-right hover:bg-zinc-850 transition-colors"
              >
                <span className="text-xs font-bold text-zinc-100">{item.title}</span>
                <ChevronDown
                  className={`w-4 h-4 text-zinc-400 transition-transform duration-200 shrink-0 ${
                    isOpen ? "rotate-180 text-red-500" : ""
                  }`}
                />
              </button>
              {isOpen && (
                <div className="px-4 pb-4 pt-1 text-xs text-zinc-300 leading-relaxed font-normal border-t border-zinc-800/40 bg-zinc-950/40">
                  {item.content}
                </div>
              )}
            </div>
          )
        })}
      </div>

      <div className="text-[11px] text-zinc-500 text-center pt-2">
        آخرین بروزرسانی قوانین: آبان ۱۴۰۳
      </div>
    </div>
  )
}
