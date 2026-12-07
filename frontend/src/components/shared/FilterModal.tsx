"use client"

import React, { useState, useMemo } from "react"
import { X, Search, Check, Folder, ChevronLeft, RotateCcw } from "lucide-react"
import { DEFAULT_PCC_CATEGORIES, PccCategoryNode } from "@/lib/pcc-catalog"

export interface FilterCriteria {
  categories: string[]
  brands: string[]
  minPrice: number | null
  maxPrice: number | null
  onlyInStock: boolean
  onlyDiscounted?: boolean
}

export const INITIAL_FILTERS: FilterCriteria = {
  categories: [],
  brands: [],
  minPrice: null,
  maxPrice: null,
  onlyInStock: false,
  onlyDiscounted: false,
}

interface FilterModalProps {
  isOpen: boolean
  onClose: () => void
  currentFilters: FilterCriteria
  onApplyFilters: (filters: FilterCriteria) => void
  onResetFilters: () => void
  categories?: PccCategoryNode[]
}

export function FilterModal({
  isOpen,
  onClose,
  currentFilters,
  onApplyFilters,
  onResetFilters,
  categories = DEFAULT_PCC_CATEGORIES,
}: FilterModalProps) {
  const [filters, setFilters] = useState<FilterCriteria>(currentFilters)
  const [catSearch, setCatSearch] = useState("")

  const categoryItems = useMemo(() => {
    const list: { id: string; label: string; level: string; isChild?: boolean }[] = []
    for (const root of categories) {
      list.push({ id: root.slug, label: root.name, level: "سطح ۱" })
      for (const child of root.children || []) {
        list.push({ id: child.slug, label: child.name, level: "سطح ۲", isChild: true })
      }
    }
    return list
  }, [categories])

  // Filter categories by live search query
  const filteredCategories = useMemo(() => {
    if (!catSearch.trim()) return categoryItems
    const q = catSearch.trim().toLowerCase()
    return categoryItems.filter((c) => c.label.toLowerCase().includes(q))
  }, [catSearch, categoryItems])

  if (!isOpen) return null

  const toggleCategory = (catId: string) => {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(catId)
        ? prev.categories.filter((c) => c !== catId)
        : [...prev.categories, catId],
    }))
  }

  const clearCategories = () => {
    setFilters((prev) => ({ ...prev, categories: [] }))
  }

  const handleApply = () => {
    onApplyFilters(filters)
    onClose()
  }

  const handleReset = () => {
    setFilters(INITIAL_FILTERS)
    onResetFilters()
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-end justify-center p-0 animate-in fade-in duration-200">
      <div className="bg-[#121215] border-t border-zinc-800/90 w-full max-w-app rounded-t-[32px] max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom-8 duration-300 pb-2">
        
        {/* Top Drag Handle */}
        <div className="pt-3 pb-1 flex justify-center shrink-0">
          <div className="w-12 h-1.5 rounded-full bg-zinc-700/80" />
        </div>

        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 py-3 border-b border-zinc-800/60 shrink-0">
          <h3 className="text-[15px] font-black text-zinc-100">فیلتر پیشرفته کالاها</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-zinc-800/80 hover:bg-zinc-700 border border-zinc-700/60 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="p-5 space-y-6 overflow-y-auto flex-1 divide-y divide-zinc-800/60">
          
          {/* Section 1: Categories */}
          <div className="space-y-3 pt-1">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-[13px] font-bold text-zinc-100">دسته‌بندی‌ها</span>
                {filters.categories.length > 0 && (
                  <span className="text-[11px] font-bold text-red-400 bg-red-500/15 border border-red-500/30 px-2 py-0.5 rounded-full">
                    {filters.categories.length} انتخاب شده
                  </span>
                )}
              </div>
              {filters.categories.length > 0 && (
                <button
                  type="button"
                  onClick={clearCategories}
                  className="text-[11px] text-zinc-400 hover:text-red-400 font-medium transition-colors"
                >
                  پاک کردن انتخاب‌ها
                </button>
              )}
            </div>

            {/* Category Search Input */}
            <div className="relative">
              <input
                type="text"
                value={catSearch}
                onChange={(e) => setCatSearch(e.target.value)}
                placeholder="جست‌وجوی بین دسته‌بندی‌ها..."
                className="w-full h-11 pl-3 pr-10 text-[12px] bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-500 focus:border-red-500 focus:ring-1 focus:ring-red-500/20 outline-none transition-all"
              />
              <Search className="w-4 h-4 absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 pointer-events-none" />
            </div>

            {/* Category Cards List */}
            <div className="max-h-56 overflow-y-auto space-y-2 pr-0.5 scrollbar-thin">
              {filteredCategories.map((cat) => {
                const isSelected = filters.categories.includes(cat.id)
                return (
                  <div
                    key={cat.id}
                    onClick={() => toggleCategory(cat.id)}
                    className={`flex items-center justify-between p-3 rounded-2xl border cursor-pointer transition-all ${
                      cat.isChild ? "mr-4" : ""
                    } ${
                      isSelected
                        ? "bg-red-600/10 border-red-600 text-red-400 shadow-sm"
                        : "bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-900"
                    }`}
                  >
                    {/* Right side: Chevron + Folder + Checkbox + Label */}
                    <div className="flex items-center gap-2.5">
                      <ChevronLeft className={`w-3.5 h-3.5 text-zinc-500 ${isSelected ? "text-red-500" : ""}`} />
                      <Folder className={`w-4 h-4 ${isSelected ? "text-red-500" : "text-zinc-400"}`} />
                      <div
                        className={`w-4 h-4 rounded-md border flex items-center justify-center transition-colors ${
                          isSelected
                            ? "bg-red-600 border-red-600 text-white"
                            : "border-zinc-600 bg-zinc-950"
                        }`}
                      >
                        {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <span className={`text-[12.5px] font-bold ${isSelected ? "text-red-400" : "text-zinc-200"}`}>
                        {cat.label}
                      </span>
                    </div>

                    {/* Left side: Level Badge */}
                    <span className="text-[10px] font-medium bg-zinc-800/90 border border-zinc-700/50 text-zinc-400 px-2 py-0.5 rounded-lg">
                      {cat.level}
                    </span>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Section 2: Price Range */}
          <div className="space-y-3 pt-5">
            <label className="text-[13px] font-bold text-zinc-100 block">
              بازه قیمت (تومان)
            </label>
            <div className="grid grid-cols-2 gap-3">
              <input
                type="number"
                placeholder="از قیمت"
                value={filters.minPrice || ""}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    minPrice: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="h-11 px-3 text-center text-[12px] bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-500 focus:border-red-500 outline-none"
              />
              <input
                type="number"
                placeholder="تا قیمت"
                value={filters.maxPrice || ""}
                onChange={(e) =>
                  setFilters({
                    ...filters,
                    maxPrice: e.target.value ? Number(e.target.value) : null,
                  })
                }
                className="h-11 px-3 text-center text-[12px] bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-500 focus:border-red-500 outline-none"
              />
            </div>
          </div>

          {/* Section 3: Checkboxes */}
          <div className="space-y-3.5 pt-5">
            <label className="flex items-center justify-between cursor-pointer group">
              <span className="text-[12.5px] font-bold text-zinc-200 group-hover:text-white transition-colors">
                فقط کالاهای تخفیف‌دار
              </span>
              <input
                type="checkbox"
                checked={filters.onlyDiscounted}
                onChange={(e) =>
                  setFilters({ ...filters, onlyDiscounted: e.target.checked })
                }
                className="w-4.5 h-4.5 rounded border-zinc-700 bg-zinc-950 text-red-600 focus:ring-red-600 accent-red-600 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between cursor-pointer group">
              <span className="text-[12.5px] font-bold text-zinc-200 group-hover:text-white transition-colors">
                فقط کالاهای موجود در انبار
              </span>
              <input
                type="checkbox"
                checked={filters.onlyInStock}
                onChange={(e) =>
                  setFilters({ ...filters, onlyInStock: e.target.checked })
                }
                className="w-4.5 h-4.5 rounded border-zinc-700 bg-zinc-950 text-red-600 focus:ring-red-600 accent-red-600 cursor-pointer"
              />
            </label>
          </div>
        </div>

        {/* Modal Sticky Bottom Action Bar */}
        <div className="p-4 pb-8 sm:pb-5 border-t border-zinc-800/80 bg-[#121215] flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleApply}
            className="flex-1 h-12 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-[13px] shadow-lg shadow-red-600/20 active:scale-98 transition-all flex items-center justify-center gap-1.5"
          >
            اعمال فیلتر
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="h-12 px-6 rounded-2xl bg-zinc-800/80 hover:bg-zinc-700 border border-zinc-700/60 text-zinc-300 hover:text-white font-bold text-[12px] flex items-center justify-center gap-1.5 transition-colors"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>حذف همه</span>
          </button>
        </div>
      </div>
    </div>
  )
}
