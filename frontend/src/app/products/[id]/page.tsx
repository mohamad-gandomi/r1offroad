"use client"

import React, { useState, useRef, useEffect } from "react"
import { useParams, useRouter } from "next/navigation"
import Link from "next/link"
import Image from "next/image"
import type { ProductVariant } from "@/data/products"
import { usePccCatalog } from "@/lib/pcc-catalog"
import { ProductDetailSkeleton } from "@/components/shared/StoreSkeletons"
import { formatPrice } from "@/lib/utils"
import {
  ChevronRight,
  ShoppingCart,
  Share2,
  Check,
  ShieldCheck,
  Star,
  Plus,
  Minus,
  Truck,
  Sparkles,
  Info,
  X,
  ZoomIn,
  ZoomOut,
  RotateCcw,
  Maximize2,
} from "lucide-react"
import { useCart } from "@/context/CartContext"
import { MarkdownContent } from "@/components/shared/MarkdownContent"

export default function ProductDetailPage() {
  const params = useParams()
  const router = useRouter()
  const productId = params?.id as string
  const { addItem, items } = useCart()
  const { products, isLoading } = usePccCatalog()

  const product = products.find(
    (p) =>
      p.id === productId ||
      p.pccId === productId ||
      (productId?.length >= 6 && p.pccId?.startsWith(productId)) ||
      p.slug === productId
  ) || null

  const baseGalleryImages =
    product && product.gallery && product.gallery.length > 0
      ? product.gallery
      : product?.image
        ? [product.image]
        : []
  const variantImages = (product?.variants || [])
    .map((v) => v.image)
    .filter((img): img is string => Boolean(img))
  const galleryImages = Array.from(new Set([...baseGalleryImages, ...variantImages]))
  const [activeImageIndex, setActiveImageIndex] = useState(0)

  // Lightbox & Zoom states
  const [isLightboxOpen, setIsLightboxOpen] = useState(false)
  const [zoomScale, setZoomScale] = useState(1)
  const [panPosition, setPanPosition] = useState({ x: 0, y: 0 })
  const lastTouchDistRef = useRef<number | null>(null)
  const lastTouchTimeRef = useRef<number>(0)
  const isDraggingRef = useRef(false)
  const dragStartRef = useRef({ x: 0, y: 0 })

  const [selectedVariant, setSelectedVariant] = useState<ProductVariant | null>(null)

  useEffect(() => {
    if (!product?.variants || product.variants.length === 0) {
      setSelectedVariant(null)
      return
    }
    setSelectedVariant((prev) => {
      if (prev && product.variants?.some((v) => v.id === prev.id)) return prev
      return product.variants?.[0] || null
    })
  }, [product?.variants])
  const [quantity, setQuantity] = useState<number>(1)
  const [isAdded, setIsAdded] = useState<boolean>(false)
  const [copiedShare, setCopiedShare] = useState<boolean>(false)

  const cartCount = items.length

  const finalUnitPrice = product
    ? (product.discountPercent
        ? product.basePrice * (1 - product.discountPercent / 100)
        : product.basePrice) + (selectedVariant ? selectedVariant.priceAddon : 0)
    : 0

  const handleAddToCart = () => {
    if (!product) return
    addItem(
      product,
      quantity,
      selectedVariant
        ? {
            id: selectedVariant.pccVariantId || selectedVariant.id,
            name: selectedVariant.name,
            priceAddon: selectedVariant.priceAddon,
          }
        : undefined
    )
    setIsAdded(true)
    setTimeout(() => setIsAdded(false), 2000)
  }

  const handleShare = () => {
    if (!product) return
    const shortCode = product.pccId ? product.pccId.slice(0, 8) : product.id
    const shareUrl = `${window.location.origin}/p/${encodeURIComponent(shortCode)}`
    if (typeof navigator !== "undefined" && navigator.share) {
      navigator.share({
        title: product.title,
        text: product.subtitle,
        url: shareUrl,
      }).catch(() => {})
    } else if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl)
      setCopiedShare(true)
      setTimeout(() => setCopiedShare(false), 2000)
    }
  }

  // Handle escape key to close lightbox
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setIsLightboxOpen(false)
        setZoomScale(1)
        setPanPosition({ x: 0, y: 0 })
      }
    }
    if (isLightboxOpen) {
      document.body.style.overflow = "hidden"
      window.addEventListener("keydown", handleKeyDown)
    } else {
      document.body.style.overflow = "auto"
    }
    return () => {
      document.body.style.overflow = "auto"
      window.removeEventListener("keydown", handleKeyDown)
    }
  }, [isLightboxOpen])

  // Pinch-to-zoom calculation
  const getTouchDistance = (t1: React.Touch, t2: React.Touch) => {
    const dx = t1.clientX - t2.clientX
    const dy = t1.clientY - t2.clientY
    return Math.sqrt(dx * dx + dy * dy)
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    if (e.touches.length === 2) {
      lastTouchDistRef.current = getTouchDistance(e.touches[0], e.touches[1])
    } else if (e.touches.length === 1) {
      // Check double tap
      const now = Date.now()
      if (now - lastTouchTimeRef.current < 300) {
        setZoomScale((prev) => (prev > 1.2 ? 1 : 2.5))
        setPanPosition({ x: 0, y: 0 })
      }
      lastTouchTimeRef.current = now
      isDraggingRef.current = true
      dragStartRef.current = {
        x: e.touches[0].clientX - panPosition.x,
        y: e.touches[0].clientY - panPosition.y,
      }
    }
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    if (e.touches.length === 2 && lastTouchDistRef.current !== null) {
      const newDist = getTouchDistance(e.touches[0], e.touches[1])
      const factor = newDist / lastTouchDistRef.current
      setZoomScale((prev) => Math.min(Math.max(1, prev * factor), 4))
      lastTouchDistRef.current = newDist
    } else if (e.touches.length === 1 && isDraggingRef.current && zoomScale > 1) {
      setPanPosition({
        x: e.touches[0].clientX - dragStartRef.current.x,
        y: e.touches[0].clientY - dragStartRef.current.y,
      })
    }
  }

  const handleTouchEnd = () => {
    lastTouchDistRef.current = null
    isDraggingRef.current = false
  }

  const resetZoom = () => {
    setZoomScale(1)
    setPanPosition({ x: 0, y: 0 })
  }

  if (isLoading) {
    return <ProductDetailSkeleton />
  }

  if (!product) {
    return (
      <div className="space-y-4 py-12 text-center">
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-8 space-y-3 shadow-2xs">
          <h1 className="text-sm font-black text-slate-900 dark:text-zinc-100">محصول مورد نظر یافت نشد</h1>
          <p className="text-xs text-slate-500 dark:text-zinc-400">
            ممکن است این کالا حذف شده یا نشانی آن تغییر کرده باشد.
          </p>
          <Link
            href="/products"
            className="inline-flex items-center justify-center h-10 px-5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold"
          >
            بازگشت به فروشگاه
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-4 pb-28">
      {/* Top Navigation Bar (Sodaneh Style: Back on Right, Cart & Share on Left in RTL) */}
      <div className="flex items-center justify-between py-1">
        {/* Back Button on Right in RTL */}
        <button
          type="button"
          onClick={() => router.back()}
          className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors shadow-2xs"
          title="بازگشت"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Action Buttons on Left in RTL */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShare}
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors shadow-2xs relative"
            title="اشتراک‌گذاری"
          >
            {copiedShare ? <Check className="w-4 h-4 text-emerald-500" /> : <Share2 className="w-4 h-4" />}
          </button>

          <Link
            href="/cart"
            className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors shadow-2xs relative"
            title="سبد خرید"
          >
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -left-1.5 bg-red-600 text-white text-[9.5px] font-black min-w-[17px] h-[17px] rounded-full aspect-square flex items-center justify-center shadow-xs leading-none px-0.5">
                {cartCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Main Product Image - Square, Simple, 100% Clean (No Badges or Overlays on Image) */}
      <div className="space-y-2.5">
        <div
          onClick={() => {
            setIsLightboxOpen(true)
            resetZoom()
          }}
          className="aspect-square w-full max-w-[420px] mx-auto rounded-3xl overflow-hidden bg-white dark:bg-zinc-950 border border-slate-200/90 dark:border-zinc-800/90 p-2 flex items-center justify-center shadow-sm cursor-zoom-in relative group"
        >
          <Image
            src={galleryImages[activeImageIndex] || product.image}
            alt={product.title}
            width={420}
            height={420}
            className="w-full h-full object-cover rounded-2xl transition-all duration-300 group-hover:scale-102"
            priority
          />
          <div className="absolute bottom-3 left-3 bg-black/60 backdrop-blur-xs text-white/80 p-1.5 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1 text-[10px]">
            <Maximize2 className="w-3.5 h-3.5" />
            <span>بزرگ‌نمایی</span>
          </div>
        </div>

        {/* Gallery Thumbnails Row: Starts from RIGHT, horizontally scrollable with touch */}
        {galleryImages.length > 1 && (
          <div
            className="flex items-center justify-start gap-2.5 overflow-x-auto no-scrollbar scrollbar-none py-1.5 px-0.5 select-none touch-pan-x"
            dir="rtl"
          >
            {galleryImages.map((imgUrl, idx) => {
              const isActive = idx === activeImageIndex
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImageIndex(idx)}
                  className={`w-16 h-16 sm:w-18 sm:h-18 rounded-2xl border overflow-hidden p-0.5 shrink-0 transition-all shadow-2xs ${
                    isActive
                      ? "border-2 border-red-600 ring-2 ring-red-600/20 scale-105"
                      : "border-slate-200 dark:border-zinc-800 opacity-60 hover:opacity-100"
                  }`}
                >
                  <Image
                    src={imgUrl}
                    alt={`${product.title} - تصویر ${idx + 1}`}
                    width={72}
                    height={72}
                    className="w-full h-full object-cover rounded-xl"
                  />
                </button>
              )
            })}
          </div>
        )}
      </div>

      {/* Product Title & Category */}
      <div className="space-y-1.5 pt-1">
        <div className="flex items-center gap-2">
          <span className={`text-[10.5px] font-bold px-2 py-0.5 rounded-md border ${
            product.inStock
              ? "text-emerald-600 dark:text-emerald-400 bg-emerald-500/10 border-emerald-500/20"
              : "text-amber-700 dark:text-amber-400 bg-amber-500/10 border-amber-500/20"
          }`}>
            {product.inStock ? "آروان آفرود • موجود در انبار" : "ناموجود"}
          </span>
          <span className="text-[10.5px] font-bold text-slate-500 dark:text-zinc-400 bg-slate-100 dark:bg-zinc-800 px-2 py-0.5 rounded-md">
            {product.categoryLabel}
          </span>
        </div>

        <h1 className="text-[15.5px] sm:text-[17px] font-black text-slate-900 dark:text-zinc-100 leading-snug">
          {product.title}
        </h1>

        {product.subtitle && (
          <p className="text-xs text-slate-500 dark:text-zinc-400 leading-relaxed font-normal">
            {product.subtitle}
          </p>
        )}

        {/* Rating Row */}
        {product.reviewsCount > 0 && (
          <div className="flex items-center gap-1.5 pt-0.5 text-xs text-slate-500 dark:text-zinc-400">
            <div className="flex items-center gap-1 text-amber-500 font-bold">
              <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
              <span>{product.rating.toFixed(1)}</span>
            </div>
            <span>•</span>
            <span className="text-[11px]">بر اساس {product.reviewsCount} دیدگاه خریداران</span>
          </div>
        )}
      </div>

      {/* Price Box & Direct In-Page Add to Cart (Sodaneh Style) */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-4 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          {/* Left Side in RTL: Discount & Original Price */}
          <div className="flex flex-col items-start gap-1">
            {product.discountPercent ? (
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-black text-red-600 dark:text-red-400 bg-red-600/10 dark:bg-red-500/10 border border-red-500/20 px-1.5 py-0.5 rounded-md">
                  ٪{product.discountPercent} تخفیف
                </span>
                <span className="text-xs text-slate-400 dark:text-zinc-500 line-through">
                  {formatPrice(product.basePrice)}
                </span>
              </div>
            ) : (
              <span className="text-[11px] text-slate-400 dark:text-zinc-500">قیمت محصول</span>
            )}
          </div>

          {/* Right Side in RTL: Final Price */}
          <div className="text-[18px] font-black text-slate-900 dark:text-zinc-100">
            {formatPrice(finalUnitPrice)}{" "}
            <span className="text-[11.5px] font-normal text-slate-500 dark:text-zinc-400">تومان</span>
          </div>
        </div>

        {/* In-Page Add to Cart Button (Requested: توی صفحه داخلی محصول دکمه افزودن به سبد خرید باشه) */}
        <button
          type="button"
          onClick={handleAddToCart}
          className={`w-full h-11 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 ${
            isAdded
              ? "bg-emerald-600 text-white"
              : "bg-red-600 hover:bg-red-700 text-white"
          }`}
        >
          {isAdded ? (
            <>
              <Check className="w-4 h-4" />
              <span>به سبد خرید افزوده شد</span>
            </>
          ) : (
            <>
              <ShoppingCart className="w-4 h-4" />
              <span>افزودن به سبد خرید</span>
            </>
          )}
        </button>
      </div>

      {/* Warranty & Guarantee Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-3 shadow-2xs flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-red-600/10 text-red-600 dark:text-red-400 flex items-center justify-center">
            <ShieldCheck className="w-4.5 h-4.5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900 dark:text-zinc-100">ضمانت اصالت و سلامت کالا</div>
            <div className="text-[10.5px] text-slate-500 dark:text-zinc-400">{product.warranty}</div>
          </div>
        </div>
        <div className="flex items-center gap-1 text-[11px] font-bold text-emerald-600 dark:text-emerald-400">
          <Truck className="w-3.5 h-3.5" />
          <span>ارسال سریع</span>
        </div>
      </div>

      {/* Variants Selection (if any) */}
      {product.variants && product.variants.length > 0 && (
        <div className="space-y-2 pt-1">
          <span className="text-xs font-bold text-slate-800 dark:text-zinc-200 block">انتخاب مدل / رنگ‌بندی:</span>
          <div className="grid grid-cols-2 gap-2">
            {product.variants.map((v) => (
              <button
                key={v.id}
                type="button"
                onClick={() => {
                  setSelectedVariant(v)
                  if (v.image) {
                    const idx = galleryImages.indexOf(v.image)
                    if (idx !== -1) setActiveImageIndex(idx)
                  }
                }}
                className={`p-2.5 rounded-xl border text-right text-xs transition-all ${
                  selectedVariant?.id === v.id
                    ? "bg-red-50 dark:bg-red-950/20 border-red-600 text-zinc-900 dark:text-zinc-100 font-bold shadow-2xs"
                    : "bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-800 text-slate-600 dark:text-zinc-300 hover:border-slate-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span>{v.name}</span>
                  {selectedVariant?.id === v.id && <Check className="w-3.5 h-3.5 text-red-600" />}
                </div>
                <div className="text-[10px] text-slate-400 dark:text-zinc-500 mt-0.5">{v.description}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Key Features Bullet List */}
      {product.features.length > 0 && (
        <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-3.5 space-y-2.5 shadow-2xs">
          <h3 className="text-xs font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-red-600" />
            <span>ویژگی‌های برجسته محصول:</span>
          </h3>
          <ul className="space-y-1.5">
            {product.features.map((f, i) => (
              <li key={i} className="text-xs text-slate-600 dark:text-zinc-300 flex items-start gap-2 leading-relaxed">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600 shrink-0 mt-1.5" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Technical Specifications */}
      {(product.weightKg > 0 || product.dimensions || product.material || Object.keys(product.specs).length > 0) && (
        <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-3.5 space-y-2 shadow-2xs">
          <h3 className="text-xs font-bold text-slate-900 dark:text-zinc-100">مشخصات فنی و ابعاد</h3>
          <table className="w-full text-xs divide-y divide-slate-100 dark:divide-zinc-800">
            <tbody>
              {product.weightKg > 0 && (
                <tr className="py-1.5 flex items-start justify-between gap-4 text-slate-600 dark:text-zinc-300">
                  <td className="text-slate-400 dark:text-zinc-500 shrink-0 whitespace-nowrap">وزن مرسوله</td>
                  <td className="font-bold text-slate-800 dark:text-zinc-200 text-left leading-relaxed">{product.weightKg} کیلوگرم</td>
                </tr>
              )}
              {product.dimensions && (
                <tr className="py-1.5 flex items-start justify-between gap-4 text-slate-600 dark:text-zinc-300">
                  <td className="text-slate-400 dark:text-zinc-500 shrink-0 whitespace-nowrap">ابعاد استاندارد</td>
                  <td className="font-bold text-slate-800 dark:text-zinc-200 text-left leading-relaxed">{product.dimensions}</td>
                </tr>
              )}
              {product.material && (
                <tr className="py-1.5 flex items-start justify-between gap-4 text-slate-600 dark:text-zinc-300">
                  <td className="text-slate-400 dark:text-zinc-500 shrink-0 whitespace-nowrap">جنس و آلیاژ</td>
                  <td className="font-bold text-slate-800 dark:text-zinc-200 text-left leading-relaxed">{product.material}</td>
                </tr>
              )}
              {Object.entries(product.specs).map(([key, val]) => (
                <tr key={key} className="py-1.5 flex items-start justify-between gap-4 text-slate-600 dark:text-zinc-300">
                  <td className="text-slate-400 dark:text-zinc-500 shrink-0 whitespace-nowrap">{key}</td>
                  <td className="font-bold text-slate-800 dark:text-zinc-200 text-left leading-relaxed">{val}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Full Description ("درباره محصول") */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-3.5 space-y-2 shadow-2xs">
        <h3 className="text-xs font-bold text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
          <Info className="w-4 h-4 text-red-600" />
          <span>درباره محصول</span>
        </h3>
        <MarkdownContent
          content={product.description}
          className="text-xs text-slate-600 dark:text-zinc-300"
        />
      </div>

      {/* Sticky Bottom Action Bar (Sodaneh Style: Quantity Counter on Left, Add Button on Right in RTL) */}
      <div className="fixed bottom-0 left-0 right-0 z-40 flex justify-center pointer-events-none">
        <div className="w-full max-w-app bg-white/95 dark:bg-[#0c0c0f]/95 backdrop-blur-md border-t border-slate-200 dark:border-zinc-800 p-2.5 px-3 flex items-center justify-between gap-3 shadow-[0_-4px_25px_rgba(0,0,0,0.15)] pointer-events-auto">
          {/* Quantity Counter (Left side in RTL) */}
          <div className="flex items-center border border-slate-200 dark:border-zinc-700/80 rounded-xl bg-slate-50 dark:bg-zinc-800/90 p-0.5 shrink-0">
            <button
              type="button"
              onClick={() => setQuantity((q) => q + 1)}
              className="w-8 h-8 flex items-center justify-center text-slate-700 dark:text-zinc-200 hover:text-red-600 dark:hover:text-red-400 active:scale-95 transition-transform"
            >
              <Plus className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-slate-900 dark:text-zinc-100 px-2.5 min-w-[24px] text-center">
              {quantity}
            </span>
            <button
              type="button"
              onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              className="w-8 h-8 flex items-center justify-center text-slate-700 dark:text-zinc-200 hover:text-red-600 dark:hover:text-red-400 active:scale-95 transition-transform"
            >
              <Minus className="w-4 h-4" />
            </button>
          </div>

          {/* Add to Cart Button (Right side in RTL) */}
          <button
            type="button"
            onClick={handleAddToCart}
            className={`flex-1 h-11 px-5 rounded-xl font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-98 ${
              isAdded
                ? "bg-emerald-600 text-white"
                : "bg-red-600 hover:bg-red-700 text-white"
            }`}
          >
            {isAdded ? (
              <>
                <Check className="w-4 h-4" />
                <span>به سبد اضافه شد</span>
              </>
            ) : (
              <>
                <ShoppingCart className="w-4 h-4" />
                <span>افزودن به سبد</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Fullscreen Pinch-to-Zoom Image Lightbox Modal */}
      {isLightboxOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/95 backdrop-blur-md flex flex-col justify-between select-none animate-in fade-in duration-200"
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
        >
          {/* Lightbox Top Header */}
          <div className="flex items-center justify-between p-4 z-20" dir="rtl">
            {/* Close Button on Right in RTL */}
            <button
              type="button"
              onClick={() => {
                setIsLightboxOpen(false)
                resetZoom()
              }}
              className="w-10 h-10 rounded-2xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors border border-white/10 shadow-lg"
              title="بستن"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Counter */}
            <div className="text-xs font-bold text-zinc-300 bg-white/10 px-3 py-1.5 rounded-xl border border-white/10">
              تصویر {activeImageIndex + 1} از {galleryImages.length}
            </div>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1.5 bg-white/10 p-1 rounded-xl border border-white/10">
              <button
                type="button"
                onClick={() => setZoomScale((s) => Math.min(s + 0.5, 4))}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white hover:bg-white/10 transition-colors"
                title="بزرگ‌نمایی"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setZoomScale((s) => Math.max(s - 0.5, 1))}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-white hover:bg-white/10 transition-colors"
                title="کوچک‌نمایی"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              {zoomScale > 1 && (
                <button
                  type="button"
                  onClick={resetZoom}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-red-400 hover:bg-white/10 transition-colors"
                  title="بازنشانی زوم"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Lightbox Main Image Canvas */}
          <div className="flex-1 flex items-center justify-center overflow-hidden p-2 relative">
            <div
              className="relative max-w-full max-h-[75vh] aspect-square flex items-center justify-center transition-transform duration-75"
              style={{
                transform: `scale(${zoomScale}) translate(${panPosition.x / zoomScale}px, ${panPosition.y / zoomScale}px)`,
                cursor: zoomScale > 1 ? "grab" : "zoom-in",
              }}
            >
              <Image
                src={galleryImages[activeImageIndex] || product.image}
                alt={product.title}
                width={700}
                height={700}
                className="max-h-[75vh] w-auto h-auto object-contain rounded-2xl select-none pointer-events-none"
                priority
              />
            </div>
          </div>

          {/* Lightbox Bottom Strip: Thumbnails */}
          <div className="p-4 z-20 flex flex-col items-center gap-2">
            <span className="text-[11px] text-zinc-400">
              برای زوم کردن دو بار لمس کنید یا از دو انگشت استفاده کنید
            </span>
            {galleryImages.length > 1 && (
              <div className="flex items-center justify-center gap-2" dir="rtl">
                {galleryImages.map((imgUrl, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setActiveImageIndex(idx)
                      resetZoom()
                    }}
                    className={`w-12 h-12 rounded-xl overflow-hidden border p-0.5 transition-all ${
                      idx === activeImageIndex
                        ? "border-2 border-red-600 scale-105"
                        : "border-white/20 opacity-50 hover:opacity-100"
                    }`}
                  >
                    <Image
                      src={imgUrl}
                      alt=""
                      width={48}
                      height={48}
                      className="w-full h-full object-cover rounded-lg"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
