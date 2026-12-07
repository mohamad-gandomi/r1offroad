"use client"

import React, { useState } from "react"
import Link from "next/link"
import {
  ChevronRight,
  Plus,
  Search,
  ChevronDown,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Headphones,
  Ticket,
  ShieldCheck,
  Send,
} from "lucide-react"
import { toPersianDigits } from "@/lib/utils"
import { useStoreSettings } from "@/context/StoreSettingsContext"

const FAQ_ITEMS = [
  {
    id: "f1",
    q: "گارانتی چادر سقفی هاردشل R1 و جک‌های هیدرولیکی چگونه است؟",
    a: "کلیه چادرهای سقفی هاردشل R1 Pro دارای ۲۴ ماه ضمانت بی‌قیدوشرط پوسته آلومینیومی و جک‌های هیدرولیکی آلمانی هستند. در صورت هرگونه افت فشار جک یا ایراد در بازشو، تعویض فوری قطعه انجام می‌شود.",
  },
  {
    id: "f2",
    q: "شیوه ارسال تجهیزات سنگین و حجیم آفرود به سراسر کشور چگونه است؟",
    a: "تجهیزات سنگین (نظیر چادر سقفی، یخچال، گالن و پمپ باد) با بسته‌بندی ایمن ضدضربه و پالت‌بندی چوبی از طریق باربری‌های معتبر کشوری و تیپاکس ارسال شده و همراه با بیمه‌نامه کامل مرسوله تحویل داده می‌شوند.",
  },
  {
    id: "f3",
    q: "آیا لوازم الکتریکی (لایت‌بار، یخچال و پمپ باد) نیاز به رله دارند؟",
    a: "بله، لایت‌بارها و پمپ‌های باد پرقدرت R1 همراه با دسته سیم فابریک رله‌دار، فیوز استاندارد و کلید کابین تقدیم می‌شوند تا هیچ‌گونه بار اضافی یا آسیب به سیم‌کشی فابریک خودرو وارد نگردد.",
  },
  {
    id: "f4",
    q: "شرایط تعویض کالا یا بازگشت وجه در صورت عدم تطابق چیست؟",
    a: "کلیه خریداران محترم از مهلت ۷ روزه تست سلامت فیزیکی و اصالت کالا برخوردارند. در صورت هرگونه مغایرت با مشخصات مندرج در سایت، کالا بدون هیچ هزینه‌ای تعویض یا مبلغ فاکتور عودت داده می‌شود.",
  },
]

export default function SupportPage() {
  const { store } = useStoreSettings()
  const [openIds, setOpenIds] = useState<string[]>(["f1"])
  const cleanPhone = store.phone.replace(/\s+/g, "")
  const waNumber = cleanPhone.startsWith("0") ? `98${cleanPhone.slice(1)}` : cleanPhone

  const toggle = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]))
  }

  return (
    <div className="space-y-4 pb-20">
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
          <Headphones className="w-4.5 h-4.5 text-red-600" />
          <span>پشتیبانی و پاسخگویی</span>
        </h1>
        <div className="w-9 h-9" />
      </div>

      {/* Info Callout */}
      <div className="rounded-2xl bg-zinc-900/90 border border-zinc-800 p-3.5 text-xs text-zinc-300 leading-relaxed font-medium shadow-xs">
        پاسخ سوالتان را در بخش راهنما بیابید یا از طریق گفتگوی آنلاین پشتیبانی با کارشناسان فنی آروان آفرود در ارتباط باشید.
      </div>

      {/* Action Cards: گفتگو با پشتیبانی & پیگیری پیام‌ها */}
      <div className="grid grid-cols-2 gap-3">
        <Link
          href="/account/support/tickets?new=1"
          className="rounded-2xl border border-zinc-800 bg-zinc-900/90 hover:border-red-600/50 p-4 flex flex-col items-center text-center transition-all shadow-xs group cursor-pointer"
        >
          <div className="w-11 h-11 rounded-2xl bg-red-600/10 text-red-500 border border-red-500/20 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
            <Headphones className="w-5 h-5" />
          </div>
          <span className="text-[13px] font-bold text-zinc-100 block">پشتیبانی آنلاین</span>
          <span className="text-[10px] text-zinc-400 mt-0.5">ارسال پیام به کارشناس فنی</span>
        </Link>

        <Link
          href="/account/support/tickets"
          className="rounded-2xl border border-zinc-800 bg-zinc-900/90 hover:border-zinc-700 p-4 flex flex-col items-center text-center transition-all shadow-xs group cursor-pointer"
        >
          <div className="w-11 h-11 rounded-2xl bg-zinc-800 text-zinc-300 border border-zinc-700/60 flex items-center justify-center mb-2.5 group-hover:scale-105 transition-transform">
            <Search className="w-5 h-5" />
          </div>
          <span className="text-[13px] font-bold text-zinc-100 block">پیگیری پشتیبانی</span>
          <span className="text-[10px] text-zinc-400 mt-0.5">مشاهده گفتگوها و پاسخ‌ها</span>
        </Link>
      </div>

      {/* FAQ Accordion (Clean Dark Theme) */}
      <div className="space-y-2 pt-1">
        <h3 className="text-[13px] font-bold text-zinc-100 px-1">سوالات متداول تجهیزات آفرود</h3>
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 divide-y divide-zinc-800 shadow-xs overflow-hidden">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openIds.includes(item.id)
            return (
              <div key={item.id} className="transition-colors">
                <button
                  type="button"
                  onClick={() => toggle(item.id)}
                  className="w-full p-4 flex items-center justify-between text-right hover:bg-zinc-850 transition-colors"
                >
                  <span className="text-xs font-bold text-zinc-100">{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-zinc-400 transition-transform duration-200 shrink-0 ${
                      isOpen ? "rotate-180 text-red-500" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="px-4 pb-4 pt-1 text-xs text-zinc-300 leading-relaxed font-normal border-t border-zinc-800/40 bg-zinc-950/40">
                    {item.a}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

      {/* Contact Info Card (Dark Mode Design System, LTR phone font) */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 space-y-3.5 shadow-xs">
        <h3 className="text-[13px] font-bold text-zinc-100">ارتباط مستقیم با دفتر و انبار مرکزی</h3>

        <div className="space-y-2.5 text-xs divide-y divide-zinc-800/60">
          <div className="flex items-center justify-between pt-1">
            <span className="text-zinc-400">شماره تماس مستقیم:</span>
            <a
              href={`tel:${cleanPhone}`}
              className="text-red-400 hover:underline font-bold tracking-wider font-num"
              dir="ltr"
            >
              {toPersianDigits(store.phone)}
            </a>
          </div>

          <div className="flex items-center justify-between pt-2.5">
            <span className="text-zinc-400">ساعات پاسخگویی:</span>
            <span className="text-zinc-200 font-medium font-num">۸ صبح تا ۸ شب (شنبه تا پنج‌شنبه)</span>
          </div>

          <div className="flex items-start justify-between gap-4 pt-2.5">
            <span className="text-zinc-400 shrink-0">آدرس دفتر مرکزی:</span>
            <span className="text-zinc-200 font-medium text-left leading-relaxed font-num">{store.address}</span>
          </div>

          <div className="flex items-center justify-between pt-2.5">
            <span className="text-zinc-400">ایمیل پشتیبانی:</span>
            <a href={`mailto:${store.email}`} className="text-zinc-300 hover:text-white" dir="ltr">
              {store.email}
            </a>
          </div>
        </div>

        {/* Direct Action Buttons */}
        <div className="grid grid-cols-2 gap-2.5 pt-2">
          <a
            href={`https://wa.me/${waNumber}`}
            target="_blank"
            rel="noreferrer"
            className="h-11 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
          >
            <MessageCircle className="w-4 h-4" />
            <span>پیام در واتساپ</span>
          </a>

          <a
            href={`tel:${cleanPhone}`}
            className="h-11 rounded-xl bg-zinc-800 hover:bg-zinc-750 text-zinc-100 font-bold text-xs flex items-center justify-center gap-1.5 border border-zinc-700 transition-colors shadow-xs"
          >
            <Phone className="w-4 h-4" />
            <span>تماس تلفنی</span>
          </a>
        </div>
      </div>
    </div>
  )
}
