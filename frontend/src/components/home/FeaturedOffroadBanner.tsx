"use client"

import React from "react"
import Link from "next/link"
import Image from "next/image"
import { ShieldAlert, ArrowLeft, Wrench } from "lucide-react"

export function FeaturedOffroadBanner() {
  return (
    <div className="relative rounded-2xl overflow-hidden my-4 border border-zinc-800 shadow-md bg-zinc-950 group">
      <div className="relative w-full h-36 sm:h-44">
        <Image
          src="/images/banners/banner-recovery.webp"
          alt="تجهیزات ریکاوری آفرود"
          fill
          className="object-cover opacity-75 group-hover:opacity-90 group-hover:scale-105 transition-all duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-black/90 via-black/60 to-transparent pointer-events-none" />
      </div>

      <div className="absolute inset-0 z-10 p-4 flex flex-col justify-between">
        <div className="space-y-1 max-w-[75%]">
          <span className="inline-flex items-center gap-1 bg-red-600/90 text-white text-[10px] font-black px-2 py-0.5 rounded-md border border-red-500/30">
            <ShieldAlert className="w-3 h-3" />
            امداد و نجات در بیابان
          </span>
          <h3 className="text-sm sm:text-base font-black text-white leading-snug drop-shadow-md">
            تجهیزات تخصصی ریکاوری آفرود
          </h3>
          <p className="text-[10.5px] text-zinc-300 line-clamp-1">
            تسمه‌های جنبشی ۱۰ تن، شگل الیافی، وینچ و کمپرسور باد دو سیلندر
          </p>
        </div>

        <div className="flex items-center justify-between pt-1">
          <Link
            href="/products"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-red-600 hover:bg-red-700 px-3.5 py-1.5 rounded-xl shadow-md active:scale-95 transition-all"
          >
            <span>بررسی تجهیزات ریکاوری</span>
            <ArrowLeft className="w-3.5 h-3.5" />
          </Link>
          <span className="text-[10px] text-zinc-400 font-medium">ضمانت رسمی تعویض R1</span>
        </div>
      </div>
    </div>
  )
}
