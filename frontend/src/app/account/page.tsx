"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import {
  User,
  Settings,
  MapPin,
  Archive,
  Bell,
  FileText,
  Headphones,
  ChevronLeft,
  Clock,
  Home,
  LogOut,
  Plus,
} from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { AddressModal } from "@/components/home/AddressModal"
import { toPersianDigits } from "@/lib/utils"

export default function AccountPage() {
  const router = useRouter()
  const { isLoggedIn, user, addresses, logout } = useAuth()
  const [isAddressModalOpen, setIsAddressModalOpen] = useState(false)

  // Redirect guest users directly to login/register page as requested
  useEffect(() => {
    if (!isLoggedIn) {
      router.replace("/auth/login?redirect=/account")
    }
  }, [isLoggedIn, router])

  if (!isLoggedIn) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3">
        <div className="w-8 h-8 border-3 border-red-600 border-t-transparent rounded-full animate-spin" />
        <span className="text-xs text-slate-500 dark:text-zinc-400 font-medium">
          در حال انتقال به صفحه ورود...
        </span>
      </div>
    )
  }

  const displayName = user?.firstName
    ? `${user.firstName} ${user.lastName || ""}`
    : "کاربر آروان آفرود"
  const displayPhone = user?.phone || "۰۹۱۵ ۵۳۷ ۶۵۸۴"
  const initialLetter = user?.firstName ? user.firstName.charAt(0) : "آ"

  return (
    <div className="space-y-4 pb-16">
      {/* Top Header */}
      <div className="flex items-center justify-between pt-1">
        <h1 className="text-[15px] font-black text-slate-900 dark:text-zinc-100">حساب من</h1>
        <button
          className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-600 dark:text-zinc-400 hover:text-slate-900 dark:hover:text-white shadow-2xs"
          title="تنظیمات"
        >
          <Settings className="w-4 h-4" />
        </button>
      </div>

      {/* Logged In Profile Card */}
      <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 p-4 flex items-center justify-between shadow-2xs">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-2xl bg-red-600/10 text-red-600 dark:text-red-400 font-bold text-lg flex items-center justify-center border border-red-500/20">
            {initialLetter}
          </div>
          <div>
            <h3 className="text-[14px] font-bold text-slate-900 dark:text-zinc-100">{displayName}</h3>
            <span dir="ltr" className="text-[11.5px] text-slate-400 dark:text-zinc-400 font-num mt-0.5 block text-right tracking-wider">
              {toPersianDigits(displayPhone)}
            </span>
          </div>
        </div>

        <Link
          href="/account/personal-info"
          className="text-[11px] font-bold text-red-600 dark:text-red-400 bg-red-600/10 dark:bg-red-500/10 hover:bg-red-600/20 border border-red-500/20 px-3 py-1.5 rounded-xl transition-colors"
        >
          ویرایش
        </Link>
      </div>

      {/* Profile Completion Callout if birthDate/nationalId missing */}
      {(!user?.birthDate || !user?.nationalId) && (
        <div className="rounded-2xl border border-red-500/30 bg-red-600/10 p-3.5 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-red-500 font-bold text-sm">!</span>
            <div>
              <span className="text-[11.5px] font-bold text-red-600 dark:text-red-400 block">
                اطلاعات هویتی شما ناقص است
              </span>
              <span className="text-[10px] text-slate-500 dark:text-zinc-400">
                جهت صدور فاکتور رسمی و ارسال باربری، اطلاعات را تکمیل نمایید
              </span>
            </div>
          </div>
          <Link
            href="/account/personal-info"
            className="text-[11px] font-bold text-red-600 dark:text-red-400 hover:underline shrink-0"
          >
            تکمیل
          </Link>
        </div>
      )}

      {/* Section 1: حساب کاربری */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-slate-400 dark:text-zinc-400 px-1">حساب کاربری</span>
        <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 shadow-2xs divide-y divide-slate-100 dark:divide-zinc-800 overflow-hidden">
          <Link
            href="/account/personal-info"
            className="flex items-center justify-between p-3.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 flex items-center justify-center">
                <User className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[12.5px] font-bold text-slate-800 dark:text-zinc-100 block">اطلاعات کاربری</span>
                <span className="text-[10px] text-slate-400 dark:text-zinc-400">نام، کد ملی، شماره موبایل</span>
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 text-slate-400 dark:text-zinc-500" />
          </Link>

          <Link
            href="/account/addresses"
            className="flex items-center justify-between p-3.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 flex items-center justify-center">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[12.5px] font-bold text-slate-800 dark:text-zinc-100 block">نشانی‌ها</span>
                <span className="text-[10px] text-slate-400 dark:text-zinc-400">
                  {addresses.length} نشانی ثبت شده برای تحویل
                </span>
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 text-slate-400 dark:text-zinc-500" />
          </Link>

          <Link
            href="/account/orders"
            className="flex items-center justify-between p-3.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 flex items-center justify-center">
                <Archive className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[12.5px] font-bold text-slate-800 dark:text-zinc-100 block">سفارش‌های من</span>
                <span className="text-[10px] text-slate-400 dark:text-zinc-400">پیگیری و وضعیت مرسولات باربری/تیپاکس</span>
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 text-slate-400 dark:text-zinc-500" />
          </Link>

          <Link
            href="/account/notifications"
            className="flex items-center justify-between p-3.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 flex items-center justify-center">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[12.5px] font-bold text-slate-800 dark:text-zinc-100 block">پیام‌ها و اعلان‌ها</span>
                <span className="text-[10px] text-slate-400 dark:text-zinc-400">پیام‌های سیستمی و تغییر وضعیت</span>
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 text-slate-400 dark:text-zinc-500" />
          </Link>
        </div>
      </div>

      {/* Section 2: اطلاعات و قوانین */}
      <div className="space-y-1.5">
        <span className="text-[11px] font-bold text-slate-400 dark:text-zinc-400 px-1">قوانین و راهنما</span>
        <div className="rounded-2xl border border-slate-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900/90 shadow-2xs divide-y divide-slate-100 dark:divide-zinc-800 overflow-hidden">
          <Link
            href="/account/terms"
            className="flex items-center justify-between p-3.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[12.5px] font-bold text-slate-800 dark:text-zinc-100 block">قوانین و حریم خصوصی</span>
                <span className="text-[10px] text-slate-400 dark:text-zinc-400">شرایط و قوانین سفارش تجهیزات آفرود</span>
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 text-slate-400 dark:text-zinc-500" />
          </Link>

          <Link
            href="/account/support"
            className="flex items-center justify-between p-3.5 hover:bg-slate-50 dark:hover:bg-zinc-800/60 transition-colors"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 flex items-center justify-center">
                <Headphones className="w-4 h-4" />
              </div>
              <div>
                <span className="text-[12.5px] font-bold text-slate-800 dark:text-zinc-100 block">پشتیبانی و سوالات متداول</span>
                <span className="text-[10px] text-slate-400 dark:text-zinc-400">تماس تلفنی، واتساپ و تلگرام R1</span>
              </div>
            </div>
            <ChevronLeft className="w-4 h-4 text-slate-400 dark:text-zinc-500" />
          </Link>
        </div>
      </div>

      {/* Sign Out Button */}
      <div className="pt-2">
        <button
          onClick={logout}
          className="w-full bg-white dark:bg-zinc-900 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-600 dark:text-red-400 font-bold py-3 px-4 rounded-2xl border border-red-500/20 text-xs transition-colors text-center shadow-xs flex items-center justify-center gap-2 active:scale-95"
        >
          <LogOut className="w-4 h-4" />
          <span>خروج از حساب کاربری</span>
        </button>
      </div>

      {/* Address Modal */}
      <AddressModal
        isOpen={isAddressModalOpen}
        onClose={() => setIsAddressModalOpen(false)}
      />
    </div>
  )
}
