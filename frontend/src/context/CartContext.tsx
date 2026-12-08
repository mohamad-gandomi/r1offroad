"use client"

import React, { createContext, useContext, useState, useEffect } from "react"
import { createPortal } from "react-dom"
import { Product } from "@/data/products"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { ShoppingBag, ArrowLeft, CheckCircle2, X } from "lucide-react"
import { formatPrice } from "@/lib/utils"

export interface CartItem {
  product: Product
  quantity: number
  variantId?: string
  variantName?: string
  variantPriceAddon?: number
}

interface CartContextType {
  items: CartItem[]
  addItem: (
    product: Product,
    quantity?: number,
    variant?: { id: string; name: string; priceAddon?: number }
  ) => void
  removeItem: (productId: string) => void
  updateQuantity: (productId: string, quantity: number) => void
  clearCart: () => void
  totalCount: number
  subtotal: number
  totalSavings: number
  notificationItem: { product: Product; quantity: number } | null
  closeNotification: () => void
  couponCode: string
  couponDiscountPercent: number
  couponSavings: number
  finalPayable: number
  applyCoupon: (code: string) => { success: boolean; message?: string }
  removeCoupon: () => void
}

const CartContext = createContext<CartContextType | undefined>(undefined)

export function CartProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const [items, setItems] = useState<CartItem[]>([])
  const [notificationItem, setNotificationItem] = useState<{ product: Product; quantity: number } | null>(null)
  const [isClient, setIsClient] = useState(false)

  useEffect(() => {
    setIsClient(true)
    const saved = localStorage.getItem("r1offroad_cart")
    if (saved) {
      try {
        setItems(JSON.parse(saved))
      } catch (e) {
        console.error(e)
      }
    }
  }, [])

  useEffect(() => {
    if (isClient) {
      localStorage.setItem("r1offroad_cart", JSON.stringify(items))
    }
  }, [items, isClient])

  const addItem = (
    product: Product,
    quantity = 1,
    variant?: { id: string; name: string; priceAddon?: number }
  ) => {
    setItems((prev) => {
      const idx = prev.findIndex(
        (i) => i.product.id === product.id && (i.variantId || undefined) === (variant?.id || undefined)
      )
      if (idx > -1) {
        const updated = [...prev]
        updated[idx].quantity += quantity
        return updated
      } else {
        return [
          ...prev,
          {
            product,
            quantity,
            ...(variant ? { variantId: variant.id, variantName: variant.name, variantPriceAddon: variant.priceAddon ?? 0 } : {}),
          },
        ]
      }
    })

    setNotificationItem({ product, quantity })
  }

  const removeItem = (productId: string) => {
    setItems((prev) => prev.filter((i) => i.product.id !== productId))
  }

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(productId)
      return
    }
    setItems((prev) =>
      prev.map((i) => (i.product.id === productId ? { ...i, quantity } : i))
    )
  }

  const [couponCode, setCouponCode] = useState("")
  const [couponDiscountPercent, setCouponDiscountPercent] = useState(0)

  const applyCoupon = (rawCode: string) => {
    const code = rawCode.trim().toUpperCase()
    if (!code) return { success: false, message: "لطفاً کد تخفیف را وارد کنید." }
    if (code === "OFFROAD") {
      setCouponCode(code)
      setCouponDiscountPercent(15)
      return { success: true }
    } else if (code === "R1PRO" || code === "R1") {
      setCouponCode(code)
      setCouponDiscountPercent(10)
      return { success: true }
    } else if (code === "HESAM") {
      setCouponCode(code)
      setCouponDiscountPercent(20)
      return { success: true }
    } else {
      return { success: false, message: "کد تخفیف وارد شده نامعتبر یا منقضی شده است." }
    }
  }

  const removeCoupon = () => {
    setCouponCode("")
    setCouponDiscountPercent(0)
  }

  const clearCart = () => {
    setItems([])
    removeCoupon()
    if (typeof window !== "undefined") localStorage.removeItem("r1offroad_cart")
  }

  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0)

  const subtotal = items.reduce((sum, item) => {
    const discountedPrice = item.product.discountPercent
      ? item.product.basePrice * (1 - item.product.discountPercent / 100)
      : item.product.basePrice
    return sum + (discountedPrice + (item.variantPriceAddon ?? 0)) * item.quantity
  }, 0)

  const totalSavings = items.reduce((sum, item) => {
    if (item.product.discountPercent) {
      const saving = (item.product.basePrice * item.product.discountPercent / 100) * item.quantity
      return sum + saving
    }
    return sum
  }, 0)

  const couponSavings = couponDiscountPercent > 0 ? Math.round((subtotal * couponDiscountPercent) / 100) : 0
  const finalPayable = Math.max(0, subtotal - couponSavings)

  const closeNotification = () => setNotificationItem(null)

  useEffect(() => {
    if (notificationItem) {
      const timer = setTimeout(() => {
        setNotificationItem(null)
      }, 7500)
      return () => clearTimeout(timer)
    }
  }, [notificationItem])

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        totalCount,
        subtotal,
        totalSavings,
        notificationItem,
        closeNotification,
        couponCode,
        couponDiscountPercent,
        couponSavings,
        finalPayable,
        applyCoupon,
        removeCoupon,
      }}
    >
      {children}

      {/* Cart Popup Notification (Balanced Contrast & Compact Width via Portal) */}
      {isClient && notificationItem &&
        createPortal(
          <div
            style={{ position: "fixed", bottom: "84px", left: 0, right: 0, zIndex: 999 }}
            className="fixed bottom-20 left-0 right-0 z-[999] flex justify-center px-4 pointer-events-none"
          >
            <div className="w-full max-w-[426px] bg-zinc-900/95 backdrop-blur-md text-zinc-100 rounded-2xl px-3.5 py-2.5 shadow-[0_10px_30px_rgba(0,0,0,0.6)] border border-emerald-500/60 flex items-center justify-between gap-3 pointer-events-auto">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                  <CheckCircle2 className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-[12px] font-bold text-white truncate">
                    به سبد خرید اضافه شد
                  </div>
                  <div className="text-[10.5px] text-zinc-400 truncate">
                    {notificationItem.product.title}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <Link
                  href="/cart"
                  onClick={closeNotification}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white text-[10.5px] font-bold px-2.5 py-1.5 rounded-xl flex items-center gap-1 transition-all active:scale-95"
                >
                  <span>مشاهده سبد</span>
                  <ArrowLeft className="w-3 h-3" />
                </Link>
                <button
                  onClick={closeNotification}
                  className="text-zinc-400 hover:text-white p-1 rounded-lg"
                  title="بستن"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>,
          document.body
        )}
    </CartContext.Provider>
  )
}

export function useCart() {
  const context = useContext(CartContext)
  if (!context) {
    throw new Error("useCart must be used within a CartProvider")
  }
  return context
}
