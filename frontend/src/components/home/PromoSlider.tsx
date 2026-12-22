"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { ChevronRight, ChevronLeft, Compass, ShieldCheck, Flame, Zap } from "lucide-react"
import { pccRequest } from "@/lib/pcc"

interface BannerSlide {
  id: string | number
  badge: string
  title: string
  subtitle: string
  image: string
  href: string
}

interface PccBannerItem {
  id: string
  eyebrow?: string | null
  displayTitle?: string | null
  subtitle?: string | null
  imageUrl: string
  mobileImageUrl?: string | null
  altText?: string | null
  linkUrl?: string | null
  buttonUrl?: string | null
}

const DEFAULT_SLIDES: BannerSlide[] = [
  {
    id: 1,
    badge: "فصل ماجراجویی و کویر",
    title: "چادرهای سقفی هاردشل آفرود R1",
    subtitle: "باز و بسته شدن جک هیدرولیکی زیر ۶۰ ثانیه",
    image: "/images/banners/banner-rooftop.webp",
    href: "/products",
  },
  {
    id: 2,
    badge: "تجهیزات نجات و امداد",
    title: "ست‌های ریکاوری، تسمه و پمپ باد",
    subtitle: "تسمه‌های جنبشی ۱۰ تن و شگل‌های الیافی نشکن",
    image: "/images/banners/banner-recovery.webp",
    href: "/products",
  },
  {
    id: 3,
    badge: "روشنایی تریل و دید شبانه",
    title: "لایت‌بار منحنی ۱۲۰ وات ضدآب IP68",
    subtitle: "پرتاب نور ۶۰۰ متری با چیپ‌های پرقدرت Cree آمریکا",
    image: "/images/banners/banner-lighting.webp",
    href: "/products",
  },
  {
    id: 4,
    badge: "خرید اقساطی اسنپ‌پی",
    title: "خرید ۴ قسطه بدون ضامن و بهره",
    subtitle: "تجهیز کامل خودرو و پرداخت آسان در ۴ ماه",
    image: "/images/banners/banner-snapp.webp",
    href: "/products",
  },
]

export function PromoSlider() {
  const [slides, setSlides] = useState<BannerSlide[]>(DEFAULT_SLIDES)
  const [current, setCurrent] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [touchStartX, setTouchStartX] = useState<number | null>(null)
  const [touchEndX, setTouchEndX] = useState<number | null>(null)

  useEffect(() => {
    let active = true
    pccRequest<{ items?: PccBannerItem[] }>("/banners/home.hero")
      .then((res) => {
        if (!active || !Array.isArray(res?.items) || res.items.length === 0) return
        const mapped: BannerSlide[] = res.items.map((item, idx) => ({
          id: item.id || idx + 1,
          badge: item.eyebrow || "",
          title: item.displayTitle || item.altText || "",
          subtitle: item.subtitle || "",
          image: item.imageUrl || item.mobileImageUrl || "",
          href: item.linkUrl || item.buttonUrl || "/products",
        })).filter((item) => Boolean(item.image))
        if (mapped.length === 0) return
        setSlides(mapped)
        setCurrent((c) => (c >= mapped.length ? 0 : c))
      })
      .catch(() => {
        // Keep local fallback slides silently
      })
    return () => {
      active = false
    }
  }, [])

  useEffect(() => {
    if (isPaused || slides.length <= 1) return
    const timer = setInterval(() => {
      setCurrent((c) => (c + 1) % slides.length)
    }, 5000)
    return () => clearInterval(timer)
  }, [isPaused, slides.length])

  const handleTouchStart = (e: React.TouchEvent) => {
    setIsPaused(true)
    setTouchStartX(e.targetTouches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEndX(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    if (!touchStartX || !touchEndX) return
    const distance = touchStartX - touchEndX
    const isLeftSwipe = distance > 50
    const isRightSwipe = distance < -50

    // Invert swipe direction for RTL natural swipe feel
    if (isLeftSwipe) {
      setCurrent((prev) => (prev - 1 + slides.length) % slides.length)
    }
    if (isRightSwipe) {
      setCurrent((prev) => (prev + 1) % slides.length)
    }

    setTouchStartX(null)
    setTouchEndX(null)
    setIsPaused(false)
  }

  return (
    <div
      className="relative rounded-2xl overflow-hidden shadow-sm border border-slate-200/80 dark:border-zinc-800"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <div
        className="flex transition-transform duration-500 ease-out"
        style={{ transform: `translateX(${current * 100}%)` }}
      >
        {slides.map((slide, idx) => (
          <Link
            key={slide.id}
            href={slide.href}
            className="w-full shrink-0 relative bg-zinc-950 text-white p-5 py-6 block overflow-hidden group min-h-[185px] sm:min-h-[200px]"
          >
            {/* Background Image */}
            <div className="absolute inset-0 z-0">
              <Image
                src={slide.image}
                alt={slide.title || "بنر آروان آفرود"}
                fill
                priority={idx === 0}
                className="object-cover opacity-85 group-hover:opacity-95 group-hover:scale-105 transition-all duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-transparent via-black/40 to-black/90 pointer-events-none"></div>
            </div>

            <div className="relative z-10 max-w-[80%] space-y-2">
              {slide.badge && (
                <span className="inline-block bg-red-600 text-white text-[10.5px] font-black px-2.5 py-0.5 rounded-md tracking-tight shadow-md border border-red-500/40">
                  {slide.badge}
                </span>
              )}
              {slide.title && (
                <h3 className="text-base sm:text-lg font-black leading-snug tracking-tight text-white drop-shadow-md group-hover:text-red-400 transition-colors">
                  {slide.title}
                </h3>
              )}
              {slide.subtitle && (
                <p className="text-[11.5px] text-zinc-200 line-clamp-1 font-medium drop-shadow-sm">
                  {slide.subtitle}
                </p>
              )}
            </div>

            <div className="absolute bottom-3 left-3 z-10">
              <span className="text-[11px] font-bold text-white bg-red-600/90 hover:bg-red-600 px-3.5 py-1.5 rounded-lg backdrop-blur-xs border border-red-500/30 inline-flex items-center gap-1 transition-all shadow-md active:scale-95">
                مشاهده اقلام
                <ChevronLeft className="w-3.5 h-3.5" />
              </span>
            </div>
          </Link>
        ))}
      </div>

      {/* Navigation Indicators */}
      <div className="absolute bottom-2.5 right-4 z-20 flex items-center gap-1.5">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrent(idx)}
            className={`h-1.5 rounded-full transition-all ${
              idx === current ? "w-5 bg-red-600 shadow-xs" : "w-1.5 bg-white/40"
            }`}
            aria-label={`اسلاید ${idx + 1}`}
          />
        ))}
      </div>
    </div>
  )
}
