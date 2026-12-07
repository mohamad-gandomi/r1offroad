"use client"

import React, { createContext, useContext, useEffect, useState } from "react"
import { usePathname } from "next/navigation"
import { PCC_API, pccRequest } from "@/lib/pcc"
import { useAuth } from "@/context/AuthContext"
import { toPersianDigits } from "@/lib/utils"

export interface StoreInfo {
  name: string
  email: string
  phone: string
  address: string
  currency: string
}

interface StoreSettingsContextType {
  store: StoreInfo
  smsAuthEnabled: boolean
  maintenanceActive: boolean
}

const DEFAULT_STORE: StoreInfo = {
  name: "آروان آفرود",
  email: "info@r1offroad.ir",
  phone: "09155174047",
  address: "مشهد، کیلومتر ۸ جاده شاندیز، ویرانی، بین ویرانی ۲۷ و ۲۹، پلاک ۱۷۷، فروشگاه آروان آفرود",
  currency: "IRT",
}

const StoreSettingsContext = createContext<StoreSettingsContextType>({
  store: DEFAULT_STORE,
  smsAuthEnabled: false,
  maintenanceActive: false,
})

export function StoreSettingsProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname()
  const { user, isLoggedIn } = useAuth()
  const [store, setStore] = useState<StoreInfo>(DEFAULT_STORE)
  const [smsAuthEnabled, setSmsAuthEnabled] = useState(false)
  const [maintenanceActive, setMaintenanceActive] = useState(false)
  const [maintenanceHtml, setMaintenanceHtml] = useState<string | null>(null)

  useEffect(() => {
    let active = true

    // 1. Fetch public store info
    pccRequest<{ store?: Partial<StoreInfo> }>("/settings")
      .then((data) => {
        if (!active || !data?.store) return
        setStore({
          name: data.store.name || DEFAULT_STORE.name,
          email: data.store.email || DEFAULT_STORE.email,
          phone: data.store.phone || DEFAULT_STORE.phone,
          address: data.store.address || DEFAULT_STORE.address,
          currency: data.store.currency || DEFAULT_STORE.currency,
        })
      })
      .catch(() => {})

    // 2. Fetch feature flags (smsAuth)
    pccRequest<{ smsAuth?: boolean }>("/settings/features")
      .then((features) => {
        if (active && typeof features?.smsAuth === "boolean") {
          setSmsAuthEnabled(features.smsAuth)
        }
      })
      .catch(() => {})

    // 3. Check maintenance mode status
    fetch(`${PCC_API}/settings/maintenance/page`, { cache: "no-store" })
      .then(async (res) => {
        if (!active) return
        if (res.status === 503 || res.headers.get("X-PCC-Maintenance") === "1") {
          const html = await res.text().catch(() => "")
          setMaintenanceActive(true)
          setMaintenanceHtml(html || null)
        } else {
          setMaintenanceActive(false)
          setMaintenanceHtml(null)
        }
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [pathname])

  const isAdmin = isLoggedIn && user?.role === "ADMIN"
  const isAuthRoute = pathname?.startsWith("/auth/")

  if (maintenanceActive && !isAdmin && !isAuthRoute) {
    return (
      <div className="min-h-screen bg-[#09090b] text-zinc-100 flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="w-full max-w-md rounded-3xl border border-zinc-800 bg-[#121215] p-6 space-y-4 shadow-2xl">
          <img
            src="/images/logo.png"
            alt={store.name}
            className="w-20 h-20 rounded-full mx-auto object-contain bg-black"
          />
          {maintenanceHtml ? (
            <div
              className="text-sm text-zinc-200 leading-relaxed space-y-2"
              dangerouslySetInnerHTML={{
                __html: maintenanceHtml
                  .replace(/<script[\s\S]*?<\/script>/gi, "")
                  .replace(/<!doctype[\s\S]*?<body[^>]*>/gi, "")
                  .replace(/<\/body>[\s\S]*/gi, ""),
              }}
            />
          ) : (
            <>
              <h1 className="text-lg font-black text-white">فروشگاه در حال به‌روزرسانی است</h1>
              <p className="text-xs text-zinc-400 leading-relaxed">
                در حال ارتقای سیستم و بروزرسانی موجودی تجهیزات هستیم. لطفاً کمی بعد دوباره مراجعه فرمایید.
              </p>
            </>
          )}
          <div className="pt-3 border-t border-zinc-800 text-xs text-zinc-400 space-y-1">
            <div>پشتیبانی: <span dir="ltr" className="font-num font-bold text-red-400">{toPersianDigits(store.phone)}</span></div>
            <div className="text-[11px] text-zinc-500">{store.email}</div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <StoreSettingsContext.Provider value={{ store, smsAuthEnabled, maintenanceActive }}>
      {maintenanceActive && isAdmin && (
        <div className="bg-amber-600 text-white text-[11px] font-bold text-center py-1 px-3 sticky top-0 z-[120]">
          حالت تعمیر و نگهداری فعال است (در حال مشاهده با دسترسی ادمین)
        </div>
      )}
      {children}
    </StoreSettingsContext.Provider>
  )
}

export function useStoreSettings() {
  return useContext(StoreSettingsContext)
}
