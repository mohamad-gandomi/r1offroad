"use client"

import React, { useEffect, useRef } from "react"
import { Loader2 } from "lucide-react"
import { toPersianDigits } from "@/lib/utils"

interface InfiniteScrollSentinelProps {
  hasMore: boolean
  isLoading: boolean
  isLoadingMore: boolean
  loadedCount: number
  total: number
  onLoadMore: () => void
}

export function InfiniteScrollSentinel({
  hasMore,
  isLoading,
  isLoadingMore,
  loadedCount,
  total,
  onLoadMore,
}: InfiniteScrollSentinelProps) {
  const sentinelRef = useRef<HTMLDivElement>(null)
  const onLoadMoreRef = useRef(onLoadMore)
  onLoadMoreRef.current = onLoadMore

  useEffect(() => {
    const el = sentinelRef.current
    if (!el || !hasMore || isLoading || isLoadingMore) return
    if (typeof IntersectionObserver === "undefined") return

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          onLoadMoreRef.current()
        }
      },
      { rootMargin: "320px 0px" }
    )
    observer.observe(el)
    return () => observer.disconnect()
  }, [hasMore, isLoading, isLoadingMore, loadedCount])

  if (loadedCount === 0 && !isLoading && !isLoadingMore) return null

  return (
    <div ref={sentinelRef} className="py-4 flex flex-col items-center justify-center gap-2">
      {isLoadingMore && (
        <div className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 dark:text-zinc-300 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 px-4 py-2 rounded-full shadow-xs">
          <Loader2 className="w-4 h-4 animate-spin text-red-600" />
          <span>در حال بارگذاری محصولات بیشتر...</span>
        </div>
      )}

      {!isLoadingMore && hasMore && (
        <button
          type="button"
          onClick={() => onLoadMoreRef.current()}
          className="text-[11px] font-bold text-slate-600 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 px-4 py-2 rounded-xl transition-colors"
        >
          نمایش محصولات بیشتر ({toPersianDigits(loadedCount)} از {toPersianDigits(total)})
        </button>
      )}

      {!hasMore && !isLoading && !isLoadingMore && total > 0 && loadedCount >= total && (
        <span className="text-[11px] text-slate-400 dark:text-zinc-500 font-medium">
          همه {toPersianDigits(total)} کالا نمایش داده شد
        </span>
      )}
    </div>
  )
}
