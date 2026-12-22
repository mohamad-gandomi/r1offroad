"use client"

import React from "react"
import Link from "next/link"
import {
  Tent,
  Compass,
  Sun,
  Flame,
  Armchair,
  Wrench,
  CarFront,
  Grid,
} from "lucide-react"
import type { PccCategoryNode } from "@/lib/pcc-catalog"
import { CategoryGridSkeleton } from "@/components/shared/StoreSkeletons"

interface CategoryGridProps {
  selectedCategory: string | null
  onSelectCategory: (category: string | null) => void
  categories?: PccCategoryNode[]
  isLoading?: boolean
}

const ICON_BY_SLUG: Record<string, React.ComponentType<{ className?: string }>> = {
  furniture: Armchair,
  lighting: Sun,
  tent: Tent,
  recovery: CarFront,
  kitchen: Flame,
  storage: Wrench,
}

export function CategoryGrid({ selectedCategory, onSelectCategory, categories = [], isLoading = false }: CategoryGridProps) {
  if (!isLoading && categories.length === 0) return null
  return (
    <section className="my-4 sm:my-5">
      <div className="flex items-center justify-between mb-3.5">
        <h2 className="text-[13.5px] font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
          <Compass className="w-4.5 h-4.5 text-red-600" />
          <span>دسته‌بندی محصولات</span>
        </h2>
        <div className="flex items-center gap-3">
          {selectedCategory && (
            <button
              type="button"
              onClick={() => onSelectCategory(null)}
              className="text-[11px] text-zinc-400 hover:text-white font-medium"
            >
              نمایش همه
            </button>
          )}
          <Link href="/products" className="text-[11px] text-red-600 dark:text-red-400 hover:underline font-bold">
            مشاهده فروشگاه
          </Link>
        </div>
      </div>

      {isLoading ? (
        <CategoryGridSkeleton count={6} />
      ) : (
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {categories.slice(0, 6).map((cat) => {
            const isSelected = selectedCategory === cat.slug
            const IconComponent = ICON_BY_SLUG[cat.slug] || Grid

            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => onSelectCategory(isSelected ? null : cat.slug)}
                className={`flex flex-col items-center justify-center rounded-2xl border p-3.5 min-h-[92px] sm:min-h-[100px] transition-all group cursor-pointer text-center ${
                  isSelected
                    ? "bg-red-600 text-white border-red-500 shadow-[0_6px_20px_rgba(220,38,38,0.28)] scale-[1.02]"
                    : "bg-white dark:bg-[#121215] border-slate-200/90 dark:border-zinc-800/90 text-slate-700 dark:text-zinc-200 hover:border-red-500/40 hover:bg-slate-50 dark:hover:bg-zinc-900 shadow-2xs"
                }`}
              >
                <IconComponent
                  className={`w-8 h-8 stroke-[1.75] mb-2.5 transition-transform group-hover:scale-110 ${
                    isSelected ? "text-white" : "text-red-600 dark:text-red-500"
                  }`}
                />
                <span
                  className={`text-[11px] font-bold leading-snug line-clamp-2 ${
                    isSelected ? "text-white" : "text-slate-800 dark:text-zinc-200"
                  }`}
                >
                  {cat.name}
                </span>
              </button>
            )
          })}
        </div>
      )}
    </section>
  )
}
