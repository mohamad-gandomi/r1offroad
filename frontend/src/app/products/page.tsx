"use client"

import React, { Suspense, useEffect, useState } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { useInfinitePccProducts } from "@/lib/pcc-catalog"
import { ProductListCard } from "@/components/shared/ProductListCard"
import { InfiniteScrollSentinel } from "@/components/shared/InfiniteScrollSentinel"
import { FilterModal, FilterCriteria, INITIAL_FILTERS } from "@/components/shared/FilterModal"
import {
  Search,
  SlidersHorizontal,
  ChevronRight,
  ShoppingCart,
  X,
  ArrowUpDown,
  Tent,
  Sun,
  Flame,
  Armchair,
  Wrench,
  CarFront,
  Grid,
} from "lucide-react"
import { useCart } from "@/context/CartContext"
import { toPersianDigits } from "@/lib/utils"

const ICON_BY_SLUG: Record<string, React.ComponentType<{ className?: string }>> = {
  all: Grid,
  furniture: Armchair,
  lighting: Sun,
  tent: Tent,
  recovery: CarFront,
  kitchen: Flame,
  storage: Wrench,
}

function ProductsPageContent() {
  const searchParams = useSearchParams()
  const initialCategory = searchParams.get("category")
  const initialSubcategory = searchParams.get("sub")
  const { items } = useCart()
  const cartCount = items.length

  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    initialCategory && initialCategory !== "all" ? initialCategory : null
  )
  const [selectedSubcategory, setSelectedSubcategory] = useState<string | null>(
    initialSubcategory || null
  )
  const [searchQuery, setSearchQuery] = useState("")
  const [debouncedSearch, setDebouncedSearch] = useState("")
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false)
  const [filters, setFilters] = useState<FilterCriteria>(INITIAL_FILTERS)
  const [sortBy, setSortBy] = useState<"default" | "price-asc" | "price-desc">("default")

  useEffect(() => {
    const paramCat = searchParams.get("category")
    const paramSub = searchParams.get("sub")
    if (paramCat !== null) {
      setSelectedCategory(paramCat && paramCat !== "all" ? paramCat : null)
      setSelectedSubcategory(paramSub || null)
    }
  }, [searchParams])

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

  const handleSelectCategory = (slug: string | null) => {
    setSelectedCategory(slug)
    setSelectedSubcategory(null)
  }

  const activeCategoryObj = selectedCategory
    ? categories.find((c) => c.slug === selectedCategory) || null
    : null

  // Filter & Sort Logic (server handles category/search/price/sort once synced; client handles remaining filters)
  const filtered = isSynced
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

  const displayTotal = isSynced && !hasClientOnlyFilters ? total : filtered.length

  const hasActiveFilters =
    filters.categories.length > 0 ||
    filters.brands.length > 0 ||
    filters.minPrice !== null ||
    filters.maxPrice !== null ||
    filters.onlyInStock ||
    filters.onlyDiscounted

  const currentCategoryLabel =
    selectedCategory && selectedCategory !== "all"
      ? categories.find((c) => c.slug === selectedCategory)?.name || "فروشگاه آروان آفرود"
      : "فروشگاه آروان آفرود"

  return (
    <div className="space-y-4 pb-20">
      {/* Top Header Bar (Sodaneh Catalog Header: Back on Right, Title in Center, Cart on Left in RTL) */}
      <div className="flex items-center justify-between py-1">
        <Link
          href="/"
          className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors shadow-2xs"
          title="بازگشت به خانه"
        >
          <ChevronRight className="w-5 h-5" />
        </Link>

        <h1 className="text-[15px] font-black text-slate-900 dark:text-zinc-100">
          {currentCategoryLabel}
        </h1>

        <Link
          href="/cart"
          className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors shadow-2xs relative"
          title="سبد خرید"
        >
          <ShoppingCart className="w-4 h-4" />
          {cartCount > 0 && (
            <span className="absolute -top-1.5 -left-1.5 bg-red-600 text-white text-[9.5px] font-black w-[18px] h-[18px] rounded-full flex items-center justify-center shadow-xs leading-none shrink-0 p-0 text-center">
              {toPersianDigits(cartCount)}
            </span>
          )}
        </Link>
      </div>

      {/* Horizontal Category Carousel (from PCC) */}
      <div
        className="flex items-center justify-start gap-2.5 overflow-x-auto no-scrollbar scrollbar-none py-1 select-none touch-pan-x"
        dir="rtl"
      >
        {[
          { slug: "all", name: "همه کالاها" },
          ...categories.map((c) => ({ slug: c.slug, name: c.name })),
        ].map((cat) => {
          const isSelected =
            cat.slug === "all" ? selectedCategory === null : selectedCategory === cat.slug
          const IconComponent = ICON_BY_SLUG[cat.slug] || Grid

          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => handleSelectCategory(cat.slug === "all" ? null : cat.slug)}
              className="flex flex-col items-center shrink-0 group cursor-pointer text-center"
            >
              <div
                className={`w-[60px] h-[60px] rounded-2xl border flex items-center justify-center p-2.5 transition-all ${
                  isSelected
                    ? "bg-red-600 text-white border-red-600 shadow-md scale-105"
                    : "bg-white dark:bg-zinc-900 border-slate-200/90 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 group-hover:scale-105 shadow-2xs"
                }`}
              >
                <IconComponent
                  className={`w-7 h-7 transition-transform group-hover:scale-110 ${
                    isSelected ? "text-white" : "text-red-600 dark:text-red-500"
                  }`}
                />
              </div>
              <span
                className={`text-[10.5px] mt-1.5 font-bold leading-tight truncate max-w-[74px] ${
                  isSelected ? "text-red-600 dark:text-red-400 font-black" : "text-slate-700 dark:text-zinc-300"
                }`}
              >
                {cat.name}
              </span>
            </button>
          )
        })}
      </div>

      {/* Search Bar Input */}
      <div className="relative">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={`جستجو در ${currentCategoryLabel}...`}
          className="w-full h-[48px] sm:h-[50px] pr-11 pl-10 text-[12.5px] font-medium bg-white dark:bg-[#121215] text-slate-900 dark:text-zinc-100 rounded-2xl border border-slate-200 dark:border-zinc-800/90 focus:border-red-500 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-zinc-500 shadow-xs"
        />
        <Search className="w-4.5 h-4.5 absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500 pointer-events-none" />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery("")}
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-300 p-1"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Filter and Quick Sort Pills Row */}
      <div
        className="flex items-center gap-2 overflow-x-auto no-scrollbar scrollbar-none py-0.5 select-none touch-pan-x"
        dir="rtl"
      >
        {/* Filter Button */}
        <button
          type="button"
          onClick={() => setIsFilterModalOpen(true)}
          className={`shrink-0 flex items-center gap-1.5 h-8 px-3 rounded-xl text-[11px] font-bold border transition-all ${
            hasActiveFilters
              ? "bg-red-600/10 border-red-600 text-red-600 dark:text-red-400 shadow-2xs"
              : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:border-slate-300 shadow-2xs"
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          <span>فیلتر</span>
          {hasActiveFilters && (
            <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0" />
          )}
        </button>

        {/* Sort Button */}
        <button
          type="button"
          onClick={() =>
            setSortBy((s) =>
              s === "default" ? "price-asc" : s === "price-asc" ? "price-desc" : "default"
            )
          }
          className={`shrink-0 flex items-center gap-1.5 h-8 px-3 rounded-xl text-[11px] font-bold border transition-all ${
            sortBy !== "default"
              ? "bg-red-600/10 border-red-600 text-red-600 dark:text-red-400"
              : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-700 dark:text-zinc-300 hover:border-slate-300 shadow-2xs"
          }`}
        >
          <ArrowUpDown className="w-3.5 h-3.5" />
          <span>
            {sortBy === "default"
              ? "پرفروش‌ترین"
              : sortBy === "price-asc"
              ? "ارزان‌ترین"
              : "گران‌ترین"}
          </span>
        </button>

        {/* Dynamic Subcategories (when a main category is selected) or Main Categories from PCC */}
        {activeCategoryObj && activeCategoryObj.children.length > 0 ? (
          <>
            <button
              type="button"
              onClick={() => setSelectedSubcategory(null)}
              className={`shrink-0 h-8 px-3 rounded-xl text-[11px] font-bold border transition-all ${
                selectedSubcategory === null
                  ? "bg-red-600 text-white border-red-600 shadow-xs"
                  : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300"
              }`}
            >
              همه {activeCategoryObj.name}
            </button>
            {activeCategoryObj.children.map((sub) => {
              const isSubSelected = selectedSubcategory === sub.slug
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setSelectedSubcategory(isSubSelected ? null : sub.slug)}
                  className={`shrink-0 h-8 px-3 rounded-xl text-[11px] font-bold border transition-all ${
                    isSubSelected
                      ? "bg-red-600 text-white border-red-600 shadow-xs"
                      : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:border-red-500/40"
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
              type="button"
              onClick={() => handleSelectCategory(null)}
              className={`shrink-0 h-8 px-3 rounded-xl text-[11px] font-bold border transition-all ${
                selectedCategory === null
                  ? "bg-red-600 text-white border-red-600 shadow-xs"
                  : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300"
              }`}
            >
              همه کالاها
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => handleSelectCategory(cat.slug)}
                className={`shrink-0 h-8 px-3 rounded-xl text-[11px] font-bold border transition-all ${
                  selectedCategory === cat.slug
                    ? "bg-red-600 text-white border-red-600 shadow-xs"
                    : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:border-slate-300"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </>
        )}
      </div>

      {/* Product Count Label (e.g. ۶۱ کالا در ...) */}
      <div className="flex items-center justify-between text-xs text-slate-500 dark:text-zinc-400 px-1 pt-1">
        <span>
          {toPersianDigits(displayTotal)} کالا در {currentCategoryLabel}
        </span>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={() => setFilters(INITIAL_FILTERS)}
            className="text-[11px] text-red-600 dark:text-red-400 font-bold hover:underline"
          >
            حذف فیلترها
          </button>
        )}
      </div>

      {/* Products List Cards */}
      <div className="space-y-3">
        {filtered.length > 0 ? (
          <>
            {filtered.map((product) => (
              <ProductListCard key={product.pccId || product.id} product={product} />
            ))}
            <InfiniteScrollSentinel
              hasMore={hasMore}
              isLoading={isLoading}
              isLoadingMore={isLoadingMore}
              loadedCount={filtered.length}
              total={displayTotal}
              onLoadMore={loadMore}
            />
          </>
        ) : (
          <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 text-center space-y-3 shadow-2xs my-6">
            <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">
              هیچ محصولی با فیلترهای انتخابی یافت نشد
            </h3>
            <p className="text-xs text-slate-500 dark:text-zinc-400 max-w-xs mx-auto">
              لطفاً فیلترها را حذف کرده یا عنوان دیگری را جستجو کنید.
            </p>
            <button
              type="button"
              onClick={() => {
                setFilters(INITIAL_FILTERS)
                setSearchQuery("")
                setSelectedCategory(null)
              }}
              className="px-4 py-2 rounded-xl bg-red-600 text-white text-xs font-bold"
            >
              پاک کردن همه فیلترها
            </button>
          </div>
        )}
      </div>

      {/* Advanced Filter Modal */}
      <FilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        currentFilters={filters}
        onApplyFilters={(newFilters) => setFilters(newFilters)}
        onResetFilters={() => setFilters(INITIAL_FILTERS)}
        categories={categories}
      />
    </div>
  )
}

export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-xs text-slate-400">در حال بارگذاری...</div>}>
      <ProductsPageContent />
    </Suspense>
  )
}
