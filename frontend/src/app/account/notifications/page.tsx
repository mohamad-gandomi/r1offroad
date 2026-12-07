"use client"

import React, { useState } from "react"
import Link from "next/link"
import { ChevronRight, RotateCw, Bell, CheckCircle2, Tag, ShieldCheck } from "lucide-react"

interface NotificationItem {
  id: string
  title: string
  message: string
  date: string
  isUnread: boolean
  type: "order" | "promo" | "security"
}

const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: "1",
    title: "ثبت سفارش جدید R1-278286",
    message: "پیش‌فاکتور سفارش شما ثبت گردید. لطفاً پس از کارت‌به‌کارت، تصویر فیش واریز را در بخش پیگیری بارگذاری نمایید.",
    date: "امروز ساعت ۲۰:۳۰",
    isUnread: true,
    type: "order",
  },
  {
    id: "2",
    title: "جشنواره تخفیف پاییزه چادرهای سقفی و ریکاوری",
    message: "تخفیف ویژه تا سقف ۱۵ درصد برای خریداران چادر سقفی هاردشل و ست‌های ریکاوری فعال گردید.",
    date: "دیروز ساعت ۱۴:۲۰",
    isUnread: false,
    type: "promo",
  },
  {
    id: "3",
    title: "ورود موفق به حساب کاربری",
    message: "ورود موفق با شماره موبایل به پنل فروشگاه آروان آفرود با موفقیت ثبت شد.",
    date: "۳ روز پیش ساعت ۱۰:۱۵",
    isUnread: false,
    type: "security",
  },
]

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS)
  const [isRefreshing, setIsRefreshing] = useState(false)

  const handleRefresh = () => {
    setIsRefreshing(true)
    setTimeout(() => setIsRefreshing(false), 600)
  }

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, isUnread: false })))
  }

  const unreadCount = notifications.filter((n) => n.isUnread).length

  return (
    <div className="space-y-4 pb-16">
      {/* Top Header */}
      <div className="flex items-center justify-between py-1">
        <Link
          href="/account"
          className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors shadow-2xs"
          title="بازگشت به حساب"
        >
          <ChevronRight className="w-5 h-5" />
        </Link>
        <h1 className="text-[15px] font-black text-slate-900 dark:text-zinc-100 flex items-center gap-1.5">
          <Bell className="w-4.5 h-4.5 text-red-600" />
          <span>پیام‌ها و اعلان‌ها</span>
        </h1>
        <button
          type="button"
          onClick={handleRefresh}
          className="w-9 h-9 rounded-xl border border-zinc-800 bg-zinc-900 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
          title="بروزرسانی"
        >
          <RotateCw className={`w-4 h-4 ${isRefreshing ? "animate-spin text-red-500" : ""}`} />
        </button>
      </div>

      {/* Subheader action */}
      <div className="flex items-center justify-between px-1 text-xs">
        <span className="text-zinc-400">
          {unreadCount > 0 ? `${unreadCount} پیام خوانده نشده` : "تمام پیام‌ها خوانده شده"}
        </span>
        {unreadCount > 0 && (
          <button
            type="button"
            onClick={markAllAsRead}
            className="text-red-400 hover:underline font-bold"
          >
            علامت‌گذاری همه به عنوان خوانده‌شده
          </button>
        )}
      </div>

      {/* Notification Cards */}
      <div className="space-y-2.5">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`rounded-2xl border p-4 space-y-1.5 transition-all shadow-xs ${
              n.isUnread
                ? "bg-red-600/10 border-red-500/40 text-zinc-100"
                : "bg-zinc-900/90 border-zinc-800 text-zinc-300"
            }`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {n.isUnread && <span className="w-2 h-2 rounded-full bg-red-500 shrink-0" />}
                <h3 className="text-xs font-bold text-zinc-100">{n.title}</h3>
              </div>
              <span className="text-[10px] text-zinc-500">{n.date}</span>
            </div>
            <p className="text-[11.5px] text-zinc-400 leading-relaxed font-normal">
              {n.message}
            </p>
          </div>
        ))}
      </div>
    </div>
  )
}
