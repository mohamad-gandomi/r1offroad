"use client"

import React from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { Home, Compass, ShoppingCart, User, PhoneCall } from "lucide-react"
import { useCart } from "@/context/CartContext"
import { useAuth } from "@/context/AuthContext"
import { toPersianDigits } from "@/lib/utils"

export function BottomNav() {
  const pathname = usePathname()
  const { items } = useCart()
  const { isLoggedIn } = useAuth()
  const cartCount = items.length

  // Hide BottomNav on cart and checkout pages so checkout action bar is completely unobstructed
  if (pathname === "/cart" || pathname?.startsWith("/checkout")) {
    return null
  }

  const navItems = [
    { href: "/", label: "خانه", icon: Home },
    { href: "/products", label: "فروشگاه", icon: Compass },
    { href: "/cart", label: "سبد خرید", icon: ShoppingCart, badge: cartCount },
    { href: "/account/support", label: "پشتیبانی", icon: PhoneCall },
    { href: isLoggedIn ? "/account" : "/auth/login?redirect=/account", label: "حساب من", icon: User },
  ]

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 flex justify-center pointer-events-none">
      <div className="w-full max-w-app bg-white/95 dark:bg-[#0c0c0f]/95 backdrop-blur-md border-t border-slate-200 dark:border-zinc-800 px-2 py-2 shadow-[0_-4px_20px_rgba(0,0,0,0.15)] pointer-events-auto transition-colors">
        <div className="flex items-center justify-around">
          {navItems.map((item) => {
            const isActive = pathname === item.href
            const Icon = item.icon
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex flex-col items-center justify-center py-1 px-3 transition-all relative ${
                  isActive
                    ? "text-red-600 dark:text-red-500 font-bold"
                    : "text-slate-500 dark:text-zinc-400 hover:text-red-600 dark:hover:text-red-400 font-medium"
                }`}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 ${isActive ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
                  {item.badge && item.badge > 0 ? (
                    <span className="absolute -top-1.5 -right-2 bg-red-600 text-white text-[10px] font-black w-[18px] h-[18px] rounded-full flex items-center justify-center shadow-xs leading-none shrink-0 p-0 text-center">
                      {toPersianDigits(item.badge)}
                    </span>
                  ) : null}
                </div>
                <span className="text-[10.5px] mt-1.5 leading-none">{item.label}</span>
              </Link>
            )
          })}
        </div>
      </div>
    </nav>
  )
}
