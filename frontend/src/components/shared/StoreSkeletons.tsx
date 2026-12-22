"use client"

import React from "react"

export function PromoSliderSkeleton() {
  return (
    <div
      className="relative rounded-2xl overflow-hidden shadow-sm border border-slate-200/80 dark:border-zinc-800 bg-slate-200/70 dark:bg-zinc-900 aspect-[16/9] min-h-[195px] animate-pulse"
      aria-label="در حال بارگذاری بنرها"
      aria-busy="true"
    >
      <div className="absolute inset-0 bg-gradient-to-tr from-slate-300/40 via-slate-200/20 to-slate-300/40 dark:from-zinc-950/60 dark:via-zinc-900/20 dark:to-zinc-800/50" />
      <div className="absolute bottom-2.5 left-2.5 h-7 w-28 rounded-lg bg-slate-300/90 dark:bg-zinc-800" />
      <div className="absolute bottom-2.5 right-4 flex items-center gap-1.5">
        <span className="h-1.5 w-5 rounded-full bg-slate-300/90 dark:bg-zinc-700" />
        <span className="h-1.5 w-1.5 rounded-full bg-slate-300/70 dark:bg-zinc-800" />
        <span className="h-1.5 w-1.5 rounded-full bg-slate-300/70 dark:bg-zinc-800" />
      </div>
    </div>
  )
}

export function CategoryGridSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="grid grid-cols-3 gap-2.5 sm:gap-3"
      aria-label="در حال بارگذاری دسته‌بندی‌ها"
      aria-busy="true"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className="flex flex-col items-center justify-center rounded-2xl border border-slate-200/90 dark:border-zinc-800/90 bg-white dark:bg-[#121215] p-3.5 min-h-[92px] sm:min-h-[100px] animate-pulse"
        >
          <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-zinc-800 mb-2.5" />
          <div className="h-3 w-16 rounded-md bg-slate-200 dark:bg-zinc-800" />
        </div>
      ))}
    </div>
  )
}

export function CategoryCarouselSkeleton({ count = 6 }: { count?: number }) {
  return (
    <div
      className="flex items-center justify-start gap-2.5 overflow-hidden py-1"
      dir="rtl"
      aria-label="در حال بارگذاری دسته‌بندی‌ها"
      aria-busy="true"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="flex flex-col items-center shrink-0 animate-pulse">
          <div className="w-[60px] h-[60px] rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-slate-200/80 dark:bg-zinc-900" />
          <div className="h-2.5 w-12 rounded bg-slate-200 dark:bg-zinc-800 mt-1.5" />
        </div>
      ))}
    </div>
  )
}

export function FilterPillsSkeleton({ count = 5 }: { count?: number }) {
  const widths = ["w-16", "w-20", "w-24", "w-20", "w-16", "w-24"]
  return (
    <div className="flex items-center gap-1.5 overflow-hidden shrink-0" aria-busy="true">
      {Array.from({ length: count }).map((_, idx) => (
        <div
          key={idx}
          className={`shrink-0 h-8 ${widths[idx % widths.length]} rounded-lg bg-slate-200/80 dark:bg-zinc-800/80 animate-pulse`}
        />
      ))}
    </div>
  )
}

export function ProductListCardSkeleton() {
  return (
    <div
      className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-3.5 shadow-2xs animate-pulse"
      aria-hidden="true"
    >
      <div className="flex items-start gap-3.5">
        <div className="h-[96px] w-[96px] sm:h-[102px] sm:w-[102px] rounded-2xl bg-slate-200/80 dark:bg-zinc-800 shrink-0" />
        <div className="min-w-0 flex-1 flex flex-col justify-between self-stretch py-0.5 space-y-2">
          <div className="space-y-1.5">
            <div className="h-4 w-4/5 rounded-md bg-slate-200 dark:bg-zinc-800" />
            <div className="h-3.5 w-1/2 rounded-md bg-slate-200/80 dark:bg-zinc-800/80" />
            <div className="h-2.5 w-3/4 rounded bg-slate-100 dark:bg-zinc-800/60 mt-1" />
          </div>
          <div className="flex items-center gap-1.5 mt-2">
            <div className="h-5 w-11 rounded-md bg-slate-200/80 dark:bg-zinc-800" />
            <div className="h-5 w-20 rounded-md bg-slate-200/60 dark:bg-zinc-800/70" />
          </div>
        </div>
      </div>

      <div className="my-3 border-t border-slate-100 dark:border-zinc-800/80" />

      <div className="flex items-center justify-between">
        <div className="h-5 w-28 rounded-md bg-slate-200 dark:bg-zinc-800" />
        <div className="flex items-center gap-1.5">
          <div className="h-8 w-14 rounded-lg bg-slate-200/80 dark:bg-zinc-800" />
          <div className="h-8 w-16 rounded-lg bg-slate-300/70 dark:bg-zinc-700/80" />
        </div>
      </div>
    </div>
  )
}

export function ProductListSkeleton({ count = 5 }: { count?: number }) {
  return (
    <div
      className="space-y-3.5"
      aria-label="در حال بارگذاری محصولات"
      aria-busy="true"
    >
      {Array.from({ length: count }).map((_, idx) => (
        <ProductListCardSkeleton key={idx} />
      ))}
    </div>
  )
}

export function ProductDetailSkeleton() {
  return (
    <div
      className="space-y-4 pb-28 animate-pulse"
      aria-label="در حال بارگذاری اطلاعات محصول"
      aria-busy="true"
    >
      <div className="flex items-center justify-between py-1">
        <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-zinc-800" />
        <div className="flex items-center gap-2">
          <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-zinc-800" />
          <div className="w-9 h-9 rounded-xl bg-slate-200 dark:bg-zinc-800" />
        </div>
      </div>

      <div className="space-y-2.5">
        <div className="aspect-square w-full max-w-[420px] mx-auto rounded-3xl bg-slate-200/80 dark:bg-zinc-900 border border-slate-200/90 dark:border-zinc-800" />
        <div className="flex items-center gap-2.5 py-1.5 px-0.5">
          <div className="w-16 h-16 rounded-2xl bg-slate-200/80 dark:bg-zinc-800 shrink-0" />
          <div className="w-16 h-16 rounded-2xl bg-slate-200/60 dark:bg-zinc-800/60 shrink-0" />
          <div className="w-16 h-16 rounded-2xl bg-slate-200/60 dark:bg-zinc-800/60 shrink-0" />
        </div>
      </div>

      <div className="space-y-2 pt-1">
        <div className="flex items-center gap-2">
          <div className="h-5 w-32 rounded-md bg-slate-200 dark:bg-zinc-800" />
          <div className="h-5 w-20 rounded-md bg-slate-200/70 dark:bg-zinc-800/70" />
        </div>
        <div className="h-6 w-4/5 rounded-md bg-slate-200 dark:bg-zinc-800" />
        <div className="h-4 w-2/3 rounded bg-slate-200/70 dark:bg-zinc-800/70" />
      </div>

      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-4 space-y-3">
        <div className="flex items-center justify-between">
          <div className="h-4 w-20 rounded bg-slate-200 dark:bg-zinc-800" />
          <div className="h-6 w-32 rounded bg-slate-200 dark:bg-zinc-800" />
        </div>
        <div className="w-full h-11 rounded-xl bg-slate-300/70 dark:bg-zinc-700/80" />
      </div>

      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-zinc-800" />
          <div className="space-y-1.5">
            <div className="h-3.5 w-32 rounded bg-slate-200 dark:bg-zinc-800" />
            <div className="h-3 w-40 rounded bg-slate-200/70 dark:bg-zinc-800/70" />
          </div>
        </div>
        <div className="h-4 w-16 rounded bg-slate-200 dark:bg-zinc-800" />
      </div>

      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-3.5 space-y-2">
        <div className="h-4 w-28 rounded bg-slate-200 dark:bg-zinc-800" />
        <div className="h-3 w-full rounded bg-slate-200/70 dark:bg-zinc-800/70" />
        <div className="h-3 w-5/6 rounded bg-slate-200/70 dark:bg-zinc-800/70" />
        <div className="h-3 w-2/3 rounded bg-slate-200/70 dark:bg-zinc-800/70" />
      </div>

      <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pointer-events-none">
        <div className="w-full max-w-app bg-white/95 dark:bg-[#0c0c0f]/95 backdrop-blur-md border-t border-slate-200 dark:border-zinc-800 p-2.5 px-3 flex items-center justify-between gap-3">
          <div className="w-24 h-10 rounded-xl bg-slate-200 dark:bg-zinc-800 shrink-0" />
          <div className="flex-1 h-11 rounded-xl bg-slate-300/70 dark:bg-zinc-700/80" />
        </div>
      </div>
    </div>
  )
}
