"use client"

import React, { useEffect, useRef, useState } from "react"
import Link from "next/link"
import { ChevronRight, Info, Check, CheckCircle2, User } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { toPersianDigits } from "@/lib/utils"

const PERSIAN_MONTHS = [
  { value: "01", label: "فروردین" },
  { value: "02", label: "اردیبهشت" },
  { value: "03", label: "خرداد" },
  { value: "04", label: "تیر" },
  { value: "05", label: "مرداد" },
  { value: "06", label: "شهریور" },
  { value: "07", label: "مهر" },
  { value: "08", label: "آبان" },
  { value: "09", label: "آذر" },
  { value: "10", label: "دی" },
  { value: "11", label: "بهمن" },
  { value: "12", label: "اسفند" },
]

const PERSIAN_YEARS = Array.from({ length: 70 }, (_, i) => 1402 - i)
const PERSIAN_DAYS = Array.from({ length: 31 }, (_, i) => String(i + 1).padStart(2, "0"))

function parseJalaliBirthDate(value?: string | null): [string, string, string] {
  if (!value) return ["", "", ""]
  const trimmed = value.trim()
  const jalaliMatch = /^(\d{4})\/(\d{1,2})\/(\d{1,2})$/.exec(trimmed)
  if (jalaliMatch) {
    return [jalaliMatch[1], jalaliMatch[2].padStart(2, "0"), jalaliMatch[3].padStart(2, "0")]
  }
  const date = new Date(trimmed)
  if (Number.isNaN(date.getTime())) return ["", "", ""]
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat("en-US-u-ca-persian", {
      timeZone: "UTC",
      year: "numeric",
      month: "numeric",
      day: "numeric",
    })
      .formatToParts(date)
      .map((item) => [item.type, item.value])
  )
  if (!parts.year || !parts.month || !parts.day) return ["", "", ""]
  return [parts.year, parts.month.padStart(2, "0"), parts.day.padStart(2, "0")]
}

export default function PersonalInfoPage() {
  const { user, completeProfile } = useAuth()
  const [initYear, initMonth, initDay] = parseJalaliBirthDate(user?.birthDate)

  const [firstName, setFirstName] = useState(user?.firstName && user.firstName !== "Customer" ? user.firstName : "")
  const [lastName, setLastName] = useState(user?.lastName || "")
  const phone = user?.phone || ""
  const [birthYear, setBirthYear] = useState(initYear)
  const [birthMonth, setBirthMonth] = useState(initMonth)
  const [birthDay, setBirthDay] = useState(initDay)
  const [nationalId, setNationalId] = useState(user?.nationalId || "")
  const [workshopName, setWorkshopName] = useState(user?.workshopName || "")
  const [isSaved, setIsSaved] = useState(false)
  const syncedUserRef = useRef(false)

  useEffect(() => {
    if (!user || syncedUserRef.current) return
    syncedUserRef.current = true
    const [y, m, d] = parseJalaliBirthDate(user.birthDate)
    if (user.firstName && user.firstName !== "Customer") setFirstName(user.firstName)
    if (user.lastName) setLastName(user.lastName)
    if (y && m && d) {
      setBirthYear(y)
      setBirthMonth(m)
      setBirthDay(d)
    }
    if (user.nationalId) setNationalId(user.nationalId)
    if (user.workshopName) setWorkshopName(user.workshopName)
  }, [user])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const birthDate =
      birthYear && birthMonth && birthDay ? `${birthYear}/${birthMonth}/${birthDay}` : undefined
    completeProfile({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      birthDate,
      nationalId: nationalId.trim() || undefined,
      workshopName: workshopName.trim() || undefined,
    })
    setIsSaved(true)
    setTimeout(() => setIsSaved(false), 3000)
  }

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
          <User className="w-4.5 h-4.5 text-red-600" />
          <span>اطلاعات کاربری و هویتی</span>
        </h1>
        <div className="w-9 h-9" />
      </div>

      {/* Info Notice Box */}
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-3.5 flex items-start gap-2.5 shadow-xs">
        <Info className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
        <p className="text-xs text-zinc-300 leading-relaxed">
          اطلاعات هویتی برای ارسال مطمئن باربری، صدور بارنامه رسمی و گارانتی تجهیزات آفرود استفاده می‌شود.
        </p>
      </div>

      {/* Success Alert */}
      {isSaved && (
        <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3 flex items-center gap-2 text-emerald-400 text-xs font-bold animate-in fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          <span>اطلاعات کاربری با موفقیت ذخیره گردید.</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-3.5">
        {/* Mobile (Read-only) */}
        <div>
          <label className="text-xs font-bold text-zinc-300 block mb-1">شماره موبایل</label>
          <input
            type="text"
            value={phone}
            disabled
            dir="ltr"
            className="w-full h-11 px-3.5 text-xs bg-zinc-900/60 border border-zinc-800 text-zinc-400 rounded-xl cursor-not-allowed text-left font-num tracking-wider"
          />
        </div>

        {/* First & Last Name */}
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="text-xs font-bold text-zinc-300 block mb-1">نام</label>
            <input
              type="text"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              className="w-full h-11 px-3.5 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:border-red-600 outline-none"
            />
          </div>
          <div>
            <label className="text-xs font-bold text-zinc-300 block mb-1">نام خانوادگی</label>
            <input
              type="text"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              className="w-full h-11 px-3.5 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:border-red-600 outline-none"
            />
          </div>
        </div>

        {/* Birth Date */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold text-zinc-300">تاریخ تولد</label>
            <span className="text-[10px] text-zinc-500">اختیاری</span>
          </div>
          <div className="grid grid-cols-3 gap-2">
            <select
              value={birthDay}
              onChange={(e) => setBirthDay(e.target.value)}
              className="h-11 px-2 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:border-red-600 outline-none text-center"
            >
              <option value="">روز</option>
              {PERSIAN_DAYS.map((d) => (
                <option key={d} value={d}>
                  {toPersianDigits(d)}
                </option>
              ))}
            </select>
            <select
              value={birthMonth}
              onChange={(e) => setBirthMonth(e.target.value)}
              className="h-11 px-2 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:border-red-600 outline-none text-center"
            >
              <option value="">ماه</option>
              {PERSIAN_MONTHS.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
            <select
              value={birthYear}
              onChange={(e) => setBirthYear(e.target.value)}
              className="h-11 px-2 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:border-red-600 outline-none text-center"
            >
              <option value="">سال</option>
              {PERSIAN_YEARS.map((y) => (
                <option key={y} value={String(y)}>
                  {toPersianDigits(y)}
                </option>
              ))}
            </select>
          </div>
          {birthYear && birthMonth && birthDay && (
            <span className="text-[10px] text-emerald-400 mt-1 block">
              ✓ فرمت صحیح است: {toPersianDigits(`${birthYear}/${birthMonth}/${birthDay}`)}
            </span>
          )}
        </div>

        {/* National ID */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold text-zinc-300">کد ملی</label>
            <span className="text-[10px] text-zinc-500">اختیاری</span>
          </div>
          <input
            type="text"
            value={nationalId}
            onChange={(e) => setNationalId(e.target.value)}
            placeholder="۱۰ رقم کد ملی"
            dir="ltr"
            className="w-full h-11 px-3.5 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:border-red-600 outline-none text-left font-num tracking-wider"
          />
        </div>

        {/* Workshop / Club Name */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="text-xs font-bold text-zinc-300">نام تیم، کارگاه یا فروشگاه شما</label>
            <span className="text-[10px] text-zinc-500">اختیاری</span>
          </div>
          <input
            type="text"
            value={workshopName}
            onChange={(e) => setWorkshopName(e.target.value)}
            placeholder="مثلاً: باشگاه آفرود کوهستان، گروه تجهیزات کمپ"
            className="w-full h-11 px-3.5 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 focus:border-red-600 outline-none"
          />
        </div>

        {/* Submit Button */}
        <div className="pt-2">
          <button
            type="submit"
            className="w-full h-12 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all active:scale-98"
          >
            <Check className="w-4 h-4" />
            <span>ذخیره تغییرات</span>
          </button>
          <span className="text-[10px] text-zinc-500 text-center block mt-2">
            با ثبت اطلاعات، مسئولیت صحت آن‌ها بر عهده کاربر است.
          </span>
        </div>
      </form>
    </div>
  )
}
