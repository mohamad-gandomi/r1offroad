"use client"

import React, { useState, useRef, useEffect } from "react"
import Link from "next/link"
import Image from "next/image"
import { useRouter } from "next/navigation"
import { Search, ShoppingCart, User, ChevronDown, ArrowLeft, X, Compass, ShieldCheck } from "lucide-react"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"
import { useStoreSettings } from "@/context/StoreSettingsContext"
import { ThemeToggle } from "@/context/ThemeContext"
import { AddressModal } from "@/components/home/AddressModal"
import { usePccCatalog } from "@/lib/pcc-catalog"
import { formatPrice, toPersianDigits } from "@/lib/utils"

interface HomeHeaderProps {
  onSearch?: (query: string) => void
}

export function HomeHeader({ onSearch }: HomeHeaderProps) {
  const router = useRouter()
  const [val, setVal] = useState("")
  const [isSearchOpen, setIsSearchOpen] = useState(false)
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)
  const { items } = useCart()
  const { isLoggedIn, selectedAddress } = useAuth()
  const { store } = useStoreSettings()
  const { products, isLoading: isCatalogLoading } = usePccCatalog()
  const searchContainerRef = useRef<HTMLDivElement>(null)
  const cartCount = items.length

  const searchResults = val.trim()
    ? products.filter((p) => {
        const q = val.trim().toLowerCase()
        return (
          p.title.toLowerCase().includes(q) ||
          p.subtitle.toLowerCase().includes(q) ||
          p.categoryLabel.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q)
        )
      })
    : []

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setVal(value)
    setIsSearchOpen(value.trim().length > 0)
    if (onSearch) onSearch(value)
  }

  // Close search dropdown on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setIsSearchOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const handleAddressClick = () => {
    if (!isLoggedIn) {
      router.push("/auth/login?redirect=/")
    } else {
      setIsAddressModalOpen(true)
    }
  }

  return (
    <div className="space-y-3 pb-1">
      {/* Top Sleek Brand Banner */}
      <Link
        href="/"
        className="flex items-center justify-between gap-3 rounded-2xl bg-gradient-to-l from-zinc-900 via-[#141418] to-red-950/40 border border-zinc-800/90 px-3.5 py-2.5 shadow-sm group hover:border-red-600/40 transition-all"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full overflow-hidden flex items-center justify-center shadow-[0_0_16px_rgba(220,38,38,0.3)] shrink-0 bg-black group-hover:scale-105 transition-transform">
            <Image
              src="/images/logo.png"
              alt="آروان آفرود - R1 Offroad Cars"
              width={128}
              height={128}
              unoptimized
              className="w-full h-full object-contain"
              priority
            />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="text-[14.5px] font-black text-white tracking-tight">{store.name}</span>
              <span className="text-[9px] font-black bg-red-600 text-white px-1.5 py-0.5 rounded-md">R1</span>
            </div>
            <p className="text-[11px] font-medium text-zinc-300 truncate mt-0.5">
              مجموعه تخصصی فروش خودرو و تجهیزات
            </p>
          </div>
        </div>
      </Link>

      {/* Header Action Row: Address on Right, Compact Action Icons on Left */}
      <div className="flex items-center justify-between pt-0.5">
        {/* Right side: Address Selector */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleAddressClick}
            className="flex flex-col text-right leading-tight group"
          >
            <span className="text-[10px] text-slate-400 dark:text-zinc-400 font-medium">ارسال به</span>
            <div className="flex items-center gap-1 text-[12px] font-bold text-slate-900 dark:text-zinc-100 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors">
              <span className="truncate max-w-[180px]">
                {isLoggedIn ? (selectedAddress ? selectedAddress.title : "انتخاب یا ثبت آدرس") : "انتخاب یا ثبت آدرس"}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-slate-400 dark:text-zinc-400 shrink-0" />
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 mr-0.5"></span>
            </div>
          </button>
        </div>

        {/* Left side: Compact Action Buttons (Cart, Account, Theme) */}
        <div className="flex items-center gap-1.5">
          <ThemeToggle className="w-8 h-8 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900" />

          <Link
            href="/cart"
            className="w-8 h-8 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 relative transition-colors shadow-2xs"
            title="سبد خرید"
          >
            <ShoppingCart className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1.5 -left-1.5 bg-red-600 text-white text-[9.5px] font-black w-[18px] h-[18px] rounded-full flex items-center justify-center shadow-xs leading-none shrink-0 p-0 text-center">
                {toPersianDigits(cartCount)}
              </span>
            )}
          </Link>

          <Link
            href={isLoggedIn ? "/account" : "/auth/login?redirect=/account"}
            className="w-8 h-8 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors shadow-2xs"
            title="حساب کاربری"
          >
            <User className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Search Input Box with Results Dropdown - Refined Premium Height & Padding */}
      <div ref={searchContainerRef} className="relative z-30">
        <div className="relative">
          <input
            type="text"
            value={val}
            onFocus={() => {
              if (val.trim()) setIsSearchOpen(true)
            }}
            onChange={handleChange}
            placeholder="جستجوی تجهیزات کمپینگ، کوه‌نوردی و آفرود..."
            className="w-full h-[50px] sm:h-[52px] pr-12 pl-11 text-[13px] font-medium bg-white dark:bg-[#121215] text-slate-900 dark:text-zinc-100 rounded-2xl border border-slate-200 dark:border-zinc-800/90 focus:border-red-500 dark:focus:border-red-500 focus:ring-4 focus:ring-red-500/10 outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-zinc-500 shadow-sm"
          />
          <Search className="w-5 h-5 absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 dark:text-zinc-500 pointer-events-none" />
          {val && (
            <button
              type="button"
              onClick={() => {
                setVal("")
                setIsSearchOpen(false)
                if (onSearch) onSearch("")
              }}
              className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-zinc-200 p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-zinc-800 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Live Search Results Dropdown */}
        {isSearchOpen && (
          <div className="absolute top-full left-0 right-0 mt-2 bg-white dark:bg-zinc-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-zinc-800 overflow-hidden max-h-[390px] overflow-y-auto divide-y divide-slate-100 dark:divide-zinc-800/70 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
            {isCatalogLoading ? (
              <div className="p-2 space-y-2 animate-pulse">
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex items-center gap-3 p-2">
                    <div className="w-12 h-12 rounded-xl bg-slate-200 dark:bg-zinc-800 shrink-0" />
                    <div className="flex-1 space-y-1.5">
                      <div className="h-3.5 w-3/4 rounded bg-slate-200 dark:bg-zinc-800" />
                      <div className="h-2.5 w-1/2 rounded bg-slate-200/70 dark:bg-zinc-800/70" />
                    </div>
                  </div>
                ))}
              </div>
            ) : searchResults.length > 0 ? (
              <>
                <div className="px-3.5 py-2 text-[11px] font-bold text-slate-500 dark:text-zinc-400 bg-slate-50 dark:bg-zinc-950 flex justify-between items-center">
                  <span>نتایج برای «{val}»</span>
                  <span className="text-red-600 dark:text-red-400 font-bold bg-red-600/10 px-2 py-0.5 rounded-md text-[10px]">
                    {searchResults.length} محصول
                  </span>
                </div>
                {searchResults.map((product) => (
                  <Link
                    key={product.id}
                    href={`/products/${product.id}`}
                    onClick={() => {
                      setIsSearchOpen(false)
                      setVal("")
                    }}
                    className="flex items-center gap-3 p-2.5 px-3 hover:bg-slate-50 dark:hover:bg-zinc-800/80 transition-colors group"
                  >
                    {/* Product Image */}
                    <div className="w-12 h-12 rounded-xl bg-slate-100 dark:bg-zinc-950 border border-slate-200/80 dark:border-zinc-800 p-0.5 shrink-0 overflow-hidden flex items-center justify-center">
                      <Image
                        src={product.image}
                        alt={product.title}
                        width={48}
                        height={48}
                        className="w-full h-full object-cover rounded-lg group-hover:scale-105 transition-transform"
                      />
                    </div>

                    {/* Product Title & Info */}
                    <div className="flex-1 min-w-0">
                      <h4 className="text-[12.5px] font-bold text-slate-800 dark:text-zinc-100 group-hover:text-red-600 dark:group-hover:text-red-400 truncate transition-colors">
                        {product.title}
                      </h4>
                      <p className="text-[10.5px] text-slate-400 dark:text-zinc-400 truncate mt-0.5">
                        {product.subtitle}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9.5px] bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 px-1.5 py-0.5 rounded">
                          {product.categoryLabel}
                        </span>
                        <span className="text-[11.5px] font-black text-red-600 dark:text-red-400">
                          {formatPrice(
                            product.discountPercent
                              ? product.basePrice * (1 - product.discountPercent / 100)
                              : product.basePrice
                          )}{" "}
                          تومان
                        </span>
                      </div>
                    </div>

                    <ArrowLeft className="w-3.5 h-3.5 text-slate-400 group-hover:text-red-600 shrink-0 transition-transform group-hover:-translate-x-0.5" />
                  </Link>
                ))}
              </>
            ) : (
              <div className="p-6 text-center text-slate-500 dark:text-zinc-400 text-xs">
                کالایی با عنوان یا مشخصات «{val}» یافت نشد.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Address Selection Modal */}
      <AddressModal isOpen={isAddressModalOpen} onClose={() => setIsAddressModalOpen(false)} />
    </div>
  )
}
