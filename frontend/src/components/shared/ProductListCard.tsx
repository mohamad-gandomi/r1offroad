"use client"

import React, { useState } from "react"
import Link from "next/link"
import Image from "next/image"
import { Product } from "@/data/products"
import { formatPrice } from "@/lib/utils"
import { Check, ArrowLeft, ShoppingBag, ShieldCheck, Star } from "lucide-react"
import { useCart } from "@/context/CartContext"

interface ProductListCardProps {
  product: Product
}

export function ProductListCard({ product }: ProductListCardProps) {
  const { addItem } = useCart()
  const [isAdded, setIsAdded] = useState(false)

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault()
    e.stopPropagation()
    addItem(product, 1)
    setIsAdded(true)
    setTimeout(() => setIsAdded(false), 2000)
  }

  const discountedPrice = product.discountPercent
    ? product.basePrice * (1 - product.discountPercent / 100)
    : product.basePrice

  return (
    <article className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-3.5 shadow-2xs hover:border-red-500/40 dark:hover:border-red-500/40 transition-all group">
      {/* Top Row: Product Image on Right, Details on Left in RTL */}
      <div className="flex items-start gap-3.5">
        {/* Right Side: Larger Product Image */}
        <Link href={`/products/${product.id}`} className="block relative shrink-0">
          <div className="h-[96px] w-[96px] sm:h-[102px] sm:w-[102px] rounded-2xl bg-slate-50 dark:bg-zinc-950 overflow-hidden border border-slate-200/80 dark:border-zinc-800 flex items-center justify-center p-1.5 group-hover:scale-102 transition-transform shadow-xs">
            <Image
              src={product.image}
              alt={product.title}
              width={102}
              height={102}
              className="h-full w-full object-cover rounded-xl"
            />
          </div>
        </Link>

        {/* Left Side: Product Info */}
        <div className="min-w-0 flex-1 flex flex-col justify-between self-stretch py-0.5">
          <div>
            <Link href={`/products/${product.id}`}>
              <h3 className="text-[13px] sm:text-[13.5px] font-bold text-slate-900 dark:text-zinc-100 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-2 leading-snug">
                {product.title}
              </h3>
            </Link>
            <p className="text-[10.5px] text-slate-500 dark:text-zinc-400 line-clamp-1 mt-1 font-normal">
              {product.subtitle}
            </p>
          </div>

          {/* Badges Row */}
          <div className="flex items-center gap-1.5 mt-2">
            <span className={`text-[10px] font-medium px-2 py-0.5 rounded-md ${
              product.inStock
                ? "text-slate-600 dark:text-zinc-300 bg-slate-100 dark:bg-zinc-800"
                : "text-amber-700 dark:text-amber-400 bg-amber-500/10"
            }`}>
              {product.inStock ? "موجود" : "ناموجود"}
            </span>
            <span className="text-[10px] font-bold text-red-600 dark:text-red-400 bg-red-600/10 dark:bg-red-500/10 border border-red-500/20 px-2 py-0.5 rounded-md">
              {product.categoryLabel}
            </span>
          </div>
        </div>
      </div>

      {/* Divider */}
      <div className="my-3 border-t border-slate-100 dark:border-zinc-800/80" />

      {/* Bottom Row: Price on Right, Small Action Button on Left (Sodaneh Layout) */}
      <div className="flex items-center justify-between">
        {/* Price Section on Right in RTL */}
        <div className="flex flex-col">
          {product.discountPercent ? (
            <div className="flex items-center gap-1.5 mb-0.5">
              <span className="text-[10px] text-slate-400 dark:text-zinc-500 line-through">
                {formatPrice(product.basePrice)}
              </span>
              <span className="text-[9.5px] font-bold bg-red-600/10 text-red-600 dark:text-red-400 border border-red-500/20 px-1.5 py-0.2 rounded">
                تخفیف {product.discountPercent}٪
              </span>
            </div>
          ) : null}

          <div className="text-[14px] font-black text-slate-900 dark:text-zinc-100">
            {formatPrice(discountedPrice)}{" "}
            <span className="text-[10.5px] font-normal text-slate-500 dark:text-zinc-400">تومان</span>
          </div>
        </div>

        {/* Compact Action Buttons on Left in RTL (View & Add to Cart) */}
        <div className="flex items-center gap-1.5">
          <Link
            href={`/products/${product.id}`}
            className="h-8 px-2.5 rounded-lg border border-slate-200 dark:border-zinc-700/80 bg-slate-50 dark:bg-zinc-800/80 hover:bg-slate-100 dark:hover:bg-zinc-750 text-slate-700 dark:text-zinc-200 text-[11px] font-bold flex items-center justify-center transition-all active:scale-95 shadow-2xs"
            title="مشاهده مشخصات محصول"
          >
            مشاهده
          </Link>

          <button
            type="button"
            onClick={handleAdd}
            className={`h-8 px-3 rounded-lg font-bold text-[11px] flex items-center gap-1 transition-all shadow-xs active:scale-95 ${
              isAdded
                ? "bg-emerald-600 text-white"
                : "bg-red-600 hover:bg-red-700 text-white"
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-3.5 h-3.5" />
                <span>افزوده شد</span>
              </>
            ) : (
              <>
                <span>+</span>
                <span>افزودن</span>
              </>
            )}
          </button>
        </div>
      </div>
    </article>
  )
}
