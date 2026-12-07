"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { Phone, Mail, MapPin, Send, ShieldCheck, Heart, Compass } from "lucide-react"
import { useStoreSettings } from "@/context/StoreSettingsContext"
import { toPersianDigits } from "@/lib/utils"

export const Footer: React.FC = () => {
  const { store } = useStoreSettings()
  const cleanPhone = store.phone.replace(/\s+/g, "")

  return (
    <footer className="w-full bg-[#0a0a0d] text-zinc-300 pt-10 pb-20 border-t border-zinc-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="space-y-4">
          <div className="flex items-center gap-3.5">
            <div className="w-16 h-16 rounded-full overflow-hidden shrink-0 shadow-[0_0_16px_rgba(220,38,38,0.28)] bg-black">
              <Image
                src="/images/logo.png"
                alt={`${store.name} - R1 Offroad Cars`}
                width={128}
                height={128}
                unoptimized
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <span className="font-display font-black text-lg text-white">{store.name} (R1 Offroad)</span>
              <span className="block text-[11px] text-red-500 font-bold">تجهیزات تخصصی کمپ، کوه‌نوردی و آفرود</span>
            </div>
          </div>

          <p className="text-xs text-zinc-400 leading-relaxed text-justify">
            فروشگاه تخصصی {store.name}؛ مرجع تامین چادرهای سقفی، وینچ و تسمه‌های ریکاوری، یخچال‌های پرتابل خودرویی، سیستم‌های روشنایی و لایت‌بار و کلیه ملزومات شب‌مانی و ماجراجویی در طبیعت با ضمانت اصالت فیزیکی و ارسال سریع.
          </p>

          <div className="flex flex-wrap items-center gap-2.5 text-xs pt-1">
            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex items-center gap-2 bg-zinc-900 hover:bg-zinc-800 text-white px-3 py-1.5 rounded-lg border border-zinc-700 transition-colors"
            >
              <Phone className="w-3.5 h-3.5 text-red-500" />
              <span dir="ltr" className="font-num tracking-wider">{toPersianDigits(store.phone)}</span>
            </a>
            {store.email && (
              <a
                href={`mailto:${store.email}`}
                className="inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 px-3 py-1.5 rounded-lg border border-zinc-700 transition-colors"
              >
                <Mail className="w-3.5 h-3.5 text-red-500" />
                <span dir="ltr">{store.email}</span>
              </a>
            )}
            <span className="text-xs text-zinc-500">مدیریت: حسام عبوسی</span>
          </div>

          {store.address && (
            <div className="flex items-start gap-1.5 text-[11px] text-zinc-400 pt-1">
              <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
              <span>{store.address}</span>
            </div>
          )}
        </div>

        <div className="mt-8 flex justify-center">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-950/70 px-5 py-4 shadow-[0_0_24px_rgba(220,38,38,0.12)]">
            <p className="mb-3 text-center text-[11px] font-bold text-zinc-400">نماد اعتماد الکترونیکی</p>
            <a referrerPolicy="origin" target="_blank" rel="noopener noreferrer" href="https://trustseal.enamad.ir/?id=9087263&Code=LT3CokvFVtX8BuSvY6hi8N0wairtGASk" className="block rounded-xl bg-white p-2 transition-transform hover:scale-105">
              <img referrerPolicy="origin" src="https://trustseal.enamad.ir/logo.aspx?id=9087263&Code=LT3CokvFVtX8BuSvY6hi8N0wairtGASk" alt="نماد اعتماد الکترونیکی" width="120" height="120" className="h-24 w-24 object-contain" />
            </a>
          </div>
        </div>

        <div className="mt-8 pt-4 border-t border-zinc-800/80 text-center text-[11px] text-zinc-500">
          تمامی حقوق مادی و معنوی برای فروشگاه {store.name} محفوظ است © ۱۴۰۵
        </div>
      </div>
    </footer>
  )
}
