"use client"

import React, { useState } from "react"
import Link from "next/link"
import { ArrowRight, MapPin, Plus, Trash2, CheckCircle2 } from "lucide-react"
import { useAuth } from "@/context/AuthContext"
import { AddressModal } from "@/components/home/AddressModal"
import { toPersianDigits } from "@/lib/utils"

export default function AddressesPage() {
  const { addresses, selectedAddress, selectAddress, deleteAddress } = useAuth()
  const [isModalOpen, setIsModalOpen] = useState(false)

  return (
    <div className="space-y-4 pb-12">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-slate-200 dark:border-zinc-800">
        <Link
          href="/account"
          className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors shadow-2xs"
        >
          <ArrowRight className="w-4 h-4" />
        </Link>
        <h1 className="text-[15px] font-black text-slate-900 dark:text-zinc-100">آدرس‌های من</h1>
        <button
          onClick={() => setIsModalOpen(true)}
          className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors shadow-2xs"
          title="افزودن آدرس جدید"
        >
          <Plus className="w-4 h-4" />
        </button>
      </div>

      {addresses.length === 0 ? (
        /* Empty State */
        <div className="rounded-2xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-[#121215] p-8 text-center space-y-4 shadow-xs my-6">
          <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-zinc-800/80 text-slate-400 dark:text-zinc-400 flex items-center justify-center mx-auto">
            <MapPin className="w-8 h-8 text-red-600 dark:text-red-500" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-zinc-100">هنوز هیچ آدرسی ثبت نکرده‌اید</h3>
            <p className="text-[11px] text-slate-500 dark:text-zinc-400 max-w-xs mx-auto mt-1 leading-relaxed">
              برای ارسال سفارشات، لطفاً اولین آدرس خود را اضافه کنید.
            </p>
          </div>
          <button
            onClick={() => setIsModalOpen(true)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-xs active:scale-95 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>افزودن اولین آدرس</span>
          </button>
        </div>
      ) : (
        /* Address List */
        <div className="space-y-3">
          {addresses.map((addr) => {
            const isSelected = selectedAddress?.id === addr.id
            return (
              <div
                key={addr.id}
                onClick={() => selectAddress(addr.id)}
                className={`rounded-2xl border p-4 flex flex-col gap-2.5 cursor-pointer transition-all ${
                  isSelected
                    ? "bg-red-50/70 dark:bg-red-950/20 border-red-600 dark:border-red-600/80 shadow-sm"
                    : "bg-white dark:bg-[#121215] border-slate-200 dark:border-zinc-800 hover:border-slate-300 dark:hover:border-zinc-700 shadow-2xs"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-[13px] font-bold text-slate-900 dark:text-zinc-100">{addr.title}</span>
                    {addr.isDefault && (
                      <span className="text-[9.5px] bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-zinc-300 border border-slate-200 dark:border-zinc-700 px-2 py-0.5 rounded-full font-bold">
                        پیش‌فرض
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    {isSelected && (
                      <span className="text-red-600 dark:text-red-400 text-xs flex items-center gap-1 font-bold">
                        <CheckCircle2 className="w-4 h-4" />
                        <span>انتخاب‌شده</span>
                      </span>
                    )}
                    <button
                      onClick={(e) => {
                        e.stopPropagation()
                        deleteAddress(addr.id)
                      }}
                      className="text-slate-400 dark:text-zinc-500 hover:text-red-500 dark:hover:text-red-400 p-1 rounded-lg transition-colors"
                      title="حذف آدرس"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <p className="text-[11.5px] text-slate-600 dark:text-zinc-300 leading-relaxed">{addr.address}</p>

                <div className="flex items-center justify-between flex-wrap gap-2 text-[11px] text-slate-500 dark:text-zinc-400 pt-2 border-t border-slate-100 dark:border-zinc-800/80">
                  {addr.recipientName && <span>تحویل‌گیرنده: <strong className="text-slate-700 dark:text-zinc-200">{addr.recipientName}</strong></span>}
                  {addr.recipientPhone && (
                    <span className="flex items-center gap-1">
                      <span>موبایل:</span>
                      <span dir="ltr" className="font-num font-bold text-slate-700 dark:text-zinc-200 tracking-wider">
                        {toPersianDigits(addr.recipientPhone)}
                      </span>
                    </span>
                  )}
                </div>
              </div>
            )
          })}

          <button
            onClick={() => setIsModalOpen(true)}
            className="w-full h-11 rounded-2xl border-2 border-dashed border-red-200 dark:border-red-900/50 bg-red-50/50 dark:bg-red-950/20 hover:bg-red-50 dark:hover:bg-red-950/30 text-red-600 dark:text-red-400 text-xs font-bold flex items-center justify-center gap-2 transition-all mt-3 active:scale-[0.99]"
          >
            <Plus className="w-4 h-4" />
            <span>افزودن آدرس جدید</span>
          </button>
        </div>
      )}

      {/* Address Modal */}
      <AddressModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} />
    </div>
  )
}
