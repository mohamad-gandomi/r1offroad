"use client"

import React, { useEffect, useState } from "react"
import Link from "next/link"
import { HomeHeader } from "@/components/home/HomeHeader"
import { PromoSlider } from "@/components/home/PromoSlider"
import { CategoryGrid } from "@/components/home/CategoryGrid"
import { ProductListCard } from "@/components/shared/ProductListCard"
import { InfiniteScrollSentinel } from "@/components/shared/InfiniteScrollSentinel"
import { FilterModal, FilterCriteria, INITIAL_FILTERS } from "@/components/shared/FilterModal"
import { useInfinitePccProducts } from "@/lib/pcc-catalog"
import { toPersianDigits } from "@/lib/utils"
import { SlidersHorizontal, ArrowUpDown, X, PackageX, Sparkles } from "lucide-react"

export default function HomePage() {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false)
  const [filters, setFilters] = useState<FilterCriteria>(INITIAL_FILTERS)
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">("default")

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 250)
    return () => clearTimeout(timer)
  }, [searchQuery])

  const hasClientOnlyFilters =
    filters.categories.length > 0 ||
    filters.brands.length > 0 ||
    filters.onlyInStock ||
    filters.onlyDiscounted

  const {
    products,
    categories,
    total,
    hasMore,
    isLoading,
    isLoadingMore,
    isSynced,
    loadMore,
  } = useInfinitePccProducts({
    pageSize: 12,
    categorySlug: selectedSubcategory || selectedCategory || undefined,
    search: debouncedSearch || undefined,
    minPrice: filters.minPrice,
    maxPrice: filters.maxPrice,
    sortBy,
    loadAll: hasClientOnlyFilters,
  })

  const handleSelectCategory = (catSlug: string | null) => {
    setSelectedCategory(catSlug)
    setSelectedSubcategory(null)
  }

  const activeCategoryObj = selectedCategory
    ? categories.find((c) => c.slug === selectedCategory) || null
    : null

  // Drag-to-Scroll handlers
  const pillsRef = React.useRef<HTMLDivElement>(null)
  const isDraggingRef = React.useRef(false)
  const startXRef = React.useRef(0)
  const scrollLeftRef = React.useRef(0)

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!pillsRef.current) return
    isDraggingRef.current = true
    startXRef.current = e.pageX - pillsRef.current.offsetLeft
    scrollLeftRef.current = pillsRef.current.scrollLeft
  }

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDraggingRef.current || !pillsRef.current) return
    e.preventDefault()
    const x = e.pageX - pillsRef.current.offsetLeft
    const walk = (x - startXRef.current) * 1.5
    pillsRef.current.scrollLeft = scrollLeftRef.current - walk
  }

  const handleMouseUpOrLeave = () => {
    isDraggingRef.current = false
  }

  const filteredProducts = isSynced
    ? products.filter((p) => {
        if (filters.categories.length > 0 && !filters.categories.includes(p.category) && !(p.subcategorySlug && filters.categories.includes(p.subcategorySlug))) return false
        if (filters.brands && filters.brands.length > 0 && !filters.brands.includes(p.brand)) return false
        if (filters.onlyInStock && !p.inStock) return false
        if (filters.onlyDiscounted && (!p.discountPercent || p.discountPercent <= 0)) return false
        return true
      })
    : products.filter((p) => {
        if (selectedCategory && p.category !== selectedCategory) return false
        if (selectedSubcategory && p.subcategorySlug !== selectedSubcategory) return false
        if (filters.categories.length > 0 && !filters.categories.includes(p.category) && !(p.subcategorySlug && filters.categories.includes(p.subcategorySlug))) return false
        if (filters.brands && filters.brands.length > 0 && !filters.brands.includes(p.brand)) return false
        if (filters.minPrice !== null && p.basePrice < filters.minPrice) return false
        if (filters.maxPrice !== null && p.basePrice > filters.maxPrice) return false
        if (filters.onlyInStock && !p.inStock) return false
        if (filters.onlyDiscounted && (!p.discountPercent || p.discountPercent <= 0)) return false

        if (searchQuery.trim() !== "") {
          const q = searchQuery.trim().toLowerCase()
          const match =
            p.title.toLowerCase().includes(q) ||
            p.subtitle.toLowerCase().includes(q) ||
            p.categoryLabel.toLowerCase().includes(q) ||
            p.brand.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q)
          if (!match) return false
        }

        return true
      }).sort((a, b) => {
        if (sortBy === "price-asc") return a.basePrice - b.basePrice
        if (sortBy === "price-desc") return b.basePrice - a.basePrice
        return 0
      })

  const displayTotal = isSynced && !hasClientOnlyFilters ? total : filteredProducts.length

  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.brands.length > 0 ||
    filters.minPrice !== null ||
    filters.maxPrice !== null ||
    filters.onlyInStock

  const CATEGORY_TABS = [
    { id: "all", label: "همه" },
    { id: "tent", label: "چادر سقفی" },
    { id: "recovery", label: "ریکاوری" },
    { id: "lighting", label: "روشنایی" },
    { id: "kitchen", label: "یخچال" },
    { id: "furniture", label: "صندلی" },
    { id: "backpack", label: "کیسه‌خواب" },
    { id: "storage", label: "گالن سوخت" },
    { id: "compressor", label: "پمپ باد" },
    { id: "outdoor", label: "کوه‌نوردی" },
  ]

  return (
    <div className="space-y-8">
      {/* 1. Header with Address and Search */}
      <HomeHeader onSearch={setSearchQuery} />

      {/* 2. Single Hero Banner (Promo Slider) */}
      <PromoSlider />

      {/* 3. Category Grid (3 columns x 2 rows = 6 items from PCC) */}
      <CategoryGrid
        selectedCategory={selectedCategory}
        onSelectCategory={handleSelectCategory}
        categories={categories}
      />

      {/* 4. Recommended Section Title & Filter Pills */}
      <section className="pt-2">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <h3 className="text-[13px] font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-red-600" />
              <span>پیشنهادهای ویژه</span>
            </h3>
            <span className="text-[10px] text-zinc-500 dark:text-zinc-400 font-bold bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded-full">
              {toPersianDigits(displayTotal)} کالا
            </span>
          </div>
          <Link href="/products" className="text-[11px] font-bold text-red-600 dark:text-red-400 hover:underline">
            کاتالوگ کامل
          </Link>
        </div>

        {/* Filter Pills Row with Desktop Drag-to-Scroll (Compact h-8 Buttons) */}
        <div
          ref={pillsRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-2.5 pt-0.5 select-none cursor-grab active:cursor-grabbing"
        >
          {/* Advanced Filter Modal Button */}
          <button
            onClick={() => setIsFilterModalOpen(true)}
            className={`shrink-0 flex items-center gap-1 h-8 px-2.5 rounded-lg text-[11px] font-bold transition-all ${
              hasActiveFilters
                ? "bg-red-600 text-white shadow-xs"
                : "bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:border-red-500 shadow-2xs"
            }`}
          >
            <SlidersHorizontal className="w-3 h-3" />
            <span>فیلتر</span>
            {hasActiveFilters && (
              <span className="w-1.5 h-1.5 rounded-full bg-white" />
            )}
          </button>

          {/* Sort Toggle Button */}
          <button
            onClick={() =>
              setSortBy((s) =>
                s === "default" ? "price-asc" : s === "price-asc" ? "price-desc" : "default"
              )
            }
            className={`shrink-0 flex items-center gap-1 h-8 px-2.5 rounded-lg text-[11px] font-bold transition-all ${
              sortBy !== "default"
                ? "bg-red-50 dark:bg-red-950/40 border border-red-500 text-red-600 dark:text-red-400"
                : "bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:border-red-500 shadow-2xs"
            }`}
          >
            <ArrowUpDown className="w-3 h-3" />
            <span>
              {sortBy === "default"
                ? "مرتب‌سازی"
                : sortBy === "price-asc"
                ? "ارزان‌ترین"
                : "گران‌ترین"}
            </span>
          </button>

          {/* Dynamic Category / Subcategory Pills (from PCC) */}
          {activeCategoryObj && activeCategoryObj.children.length > 0 ? (
            <>
              <button
                onClick={() => setSelectedSubcategory(null)}
                className={`shrink-0 h-8 px-3 rounded-lg text-[11px] transition-all ${
                  selectedSubcategory === null
                    ? "bg-red-600 text-white font-bold shadow-xs"
                    : "bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 font-medium border border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 shadow-2xs"
                }`}
              >
                همه {activeCategoryObj.name}
              </button>
              {activeCategoryObj.children.map((sub) => {
                const isSubSelected = selectedSubcategory === sub.slug
                return (
                  <button
                    key={sub.id}
                    onClick={() => setSelectedSubcategory(isSubSelected ? null : sub.slug)}
                    className={`shrink-0 h-8 px-3 rounded-lg text-[11px] transition-all ${
                      isSubSelected
                        ? "bg-red-600 text-white font-bold shadow-xs"
                        : "bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-300 font-medium border border-slate-200 dark:border-zinc-800 hover:border-red-500/40 shadow-2xs"
                    }`}
                  >
                    {sub.name}
                  </button>
                )
              })}
            </>
          ) : (
            <>
              <button
                onClick={() => handleSelectCategory(null)}
                className={`shrink-0 h-8 px-2.5 rounded-lg text-[11px] transition-all ${
                  selectedCategory === null
                    ? "bg-red-600 text-white font-bold shadow-xs"
                    : "bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 font-medium border border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 shadow-2xs"
                }`}
              >
                همه کالاها
              </button>
              {categories.map((cat) => {
                const isSelected = selectedCategory === cat.slug
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleSelectCategory(cat.slug)}
                    className={`shrink-0 h-8 px-2.5 rounded-lg text-[11px] transition-all ${
                      isSelected
                        ? "bg-red-600 text-white font-bold shadow-xs"
                        : "bg-white dark:bg-zinc-900 text-slate-600 dark:text-zinc-400 font-medium border border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 shadow-2xs"
                    }`}
                  >
                    {cat.name}
                  </button>
                )
              })}
            </>
          )}
        </div>

        {/* Active Filters Clear Bar */}
        {(hasActiveFilters || searchQuery) && (
          <div className="flex items-center justify-between bg-slate-100 dark:bg-zinc-850 px-3.5 py-2 rounded-xl mb-3 text-[11.5px]">
            <span className="text-slate-600 dark:text-zinc-400 font-medium">
              {searchQuery && `جستجو: «${searchQuery}» `}
              {hasActiveFilters && "فیلترهای سفارشی فعال است"}
            </span>
            <button
              onClick={() => {
                setFilters(INITIAL_FILTERS)
                handleSelectCategory(null)
                setSearchQuery("")
              }}
              className="text-red-600 dark:text-red-400 font-bold hover:underline flex items-center gap-1"
            >
              <X className="w-3.5 h-3.5" />
              <span>پاک‌کردن فیلترها</span>
            </button>
          </div>
        )}

        {/* Product Horizontal List Cards */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center space-y-2 shadow-2xs my-4">
            <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-zinc-800 text-slate-400 flex items-center justify-center mx-auto">
              <PackageX className="w-6 h-6" />
            </div>
            <h4 className="text-xs font-bold text-slate-800 dark:text-zinc-200">هیچ کالایی با این مشخصات یافت نشد</h4>
            <p className="text-[10.5px] text-slate-500 dark:text-zinc-400">
              لطفاً فیلترها را تغییر دهید یا در میان همه تجهیزات جستجو کنید.
            </p>
            <button
              onClick={() => {
                setFilters(INITIAL_FILTERS)
                handleSelectCategory(null)
                setSearchQuery("")
              }}
              className="mt-2 text-xs font-bold text-red-600 dark:text-red-400 hover:underline"
            >
              نمایش همه تجهیزات
            </button>
          </div>
        ) : (
          <>
            <div className="space-y-3.5 mt-2">
              {filteredProducts.map((p) => (
                <ProductListCard key={p.pccId || p.id} product={p} />
              ))}
            </div>
            <InfiniteScrollSentinel
              hasMore={hasMore}
              isLoading={isLoading}
              isLoadingMore={isLoadingMore}
              loadedCount={filteredProducts.length}
              total={displayTotal}
              onLoadMore={loadMore}
            />
          </>
        )}
      </section>

      {/* Advanced Filter Modal */}
      <FilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        currentFilters={filters}
        onApplyFilters={(f) => setFilters(f)}
        onResetFilters={() => setFilters(INITIAL_FILTERS)}
        categories={categories}
      />
    </div>
  )
}
