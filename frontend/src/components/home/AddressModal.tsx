"use client"

import React, { useState } from "react"
import { useAuth, UserAddress } from "@/context/AuthContext"
import { X, MapPin, Check, Plus, Trash2, ChevronLeft } from "lucide-react"

interface AddressModalProps {
  isOpen: boolean
  onClose: () => void
}

export function AddressModal({ isOpen, onClose }: AddressModalProps) {
  const { addresses, selectedAddress, selectAddress, addAddress, deleteAddress } = useAuth()
  const [showAddForm, setShowAddForm] = useState(false)
  const [title, setTitle] = useState("کارگاه و انبار مرکزی")
  const [addressText, setAddressText] = useState("")
  const [recipientName, setRecipientName] = useState("")
  const [recipientPhone, setRecipientPhone] = useState("")

  if (!isOpen) return null

  const handleSelect = (addr: UserAddress) => {
    selectAddress(addr.id)
    onClose()
  }

  const handleCreateAddress = (e: React.FormEvent) => {
    e.preventDefault()
    if (!addressText.trim()) return

    addAddress({
      title: title.trim() || "نشانی جدید",
      address: addressText.trim(),
      isDefault: addresses.length === 0,
      recipientName: recipientName.trim() || undefined,
      recipientPhone: recipientPhone.trim() || undefined,
    })

    setAddressText("")
    setShowAddForm(false)
    onClose()
  }

  return (
    <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/85 backdrop-blur-sm transition-opacity animate-in fade-in duration-200">
      {/* Backdrop click area */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Bottom Sheet Modal Container (max-w-app 450px) */}
      <div className="relative z-10 w-full max-w-app rounded-t-[32px] bg-[#121215] p-5 pb-8 shadow-2xl transition-transform animate-in slide-in-from-bottom duration-300 border-t border-zinc-800 text-zinc-100 max-h-[90dvh] overflow-y-auto">
        {/* Grab Handle */}
        <div className="mx-auto mb-3 h-1.5 w-12 rounded-full bg-zinc-700/80" />

        {/* Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-zinc-800/80">
          <h3 className="text-[15px] font-black text-zinc-100">انتخاب نشانی تحویل</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-xl bg-zinc-850 hover:bg-zinc-800 border border-zinc-750 flex items-center justify-center text-zinc-400 hover:text-white transition-colors"
            title="بستن"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!showAddForm ? (
          /* Address List View */
          <div className="space-y-3 pt-3">
            <div className="space-y-2.5">
              {addresses.map((addr) => {
                const isSelected = selectedAddress?.id === addr.id
                return (
                  <div
                    key={addr.id}
                    onClick={() => handleSelect(addr)}
                    className={`rounded-2xl border p-3.5 cursor-pointer transition-all flex items-start justify-between gap-3 ${
                      isSelected
                        ? "bg-red-600/10 border-red-600 text-zinc-100 shadow-sm"
                        : "bg-zinc-900 border-zinc-800 hover:border-zinc-700 text-zinc-300"
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className={`w-4 h-4 rounded-full border-4 mt-0.5 shrink-0 ${
                          isSelected ? "border-red-600 bg-white" : "border-zinc-600 bg-zinc-950"
                        }`}
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className={`text-[12.5px] font-bold ${isSelected ? "text-red-400" : "text-zinc-200"}`}>
                            {addr.title}
                          </span>
                          {addr.isDefault && (
                            <span className="text-[9.5px] bg-red-600/15 text-red-400 border border-red-500/20 px-2 py-0.5 rounded-full font-bold">
                              پیش‌فرض
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed line-clamp-2">
                          {addr.address}
                        </p>
                      </div>
                    </div>

                    {addresses.length > 1 && (
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation()
                          deleteAddress(addr.id)
                        }}
                        className="text-zinc-500 hover:text-red-400 p-1 transition-colors shrink-0"
                        title="حذف نشانی"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                )
              })}
            </div>

            {/* Action Buttons */}
            <div className="pt-2 space-y-2">
              <button
                type="button"
                onClick={() => setShowAddForm(true)}
                className="w-full h-11 rounded-2xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-850 text-red-400 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>افزودن آدرس جدید</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-full h-11 rounded-2xl bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 font-bold text-xs flex items-center justify-center transition-colors"
              >
                مدیریت آدرس‌ها
              </button>
            </div>
          </div>
        ) : (
          /* Add New Address Form */
          <form onSubmit={handleCreateAddress} className="space-y-3.5 pt-3">
            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-1">عنوان نشانی</label>
              <input
                type="text"
                placeholder="مثلاً: منزل، کارگاه، انبار تهران"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                className="w-full h-11 px-3 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-500 focus:border-red-600 outline-none"
              />
            </div>

            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-1">نشانی پستی دقیق</label>
              <textarea
                placeholder="استان، شهر، خیابان، کوچه، پلاک، واحد..."
                value={addressText}
                onChange={(e) => setAddressText(e.target.value)}
                required
                rows={3}
                className="w-full p-3 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-500 focus:border-red-600 outline-none resize-none leading-relaxed"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">نام تحویل‌گیرنده</label>
                <input
                  type="text"
                  placeholder="اختیاری"
                  value={recipientName}
                  onChange={(e) => setRecipientName(e.target.value)}
                  className="w-full h-11 px-3 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-500 focus:border-red-600 outline-none"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">شماره تماس</label>
                <input
                  type="tel"
                  placeholder="اختیاری"
                  value={recipientPhone}
                  onChange={(e) => setRecipientPhone(e.target.value)}
                  dir="ltr"
                  className="w-full h-11 px-3 text-xs bg-zinc-950 border border-zinc-800 rounded-xl text-zinc-100 placeholder:text-zinc-500 focus:border-red-600 outline-none text-right"
                />
              </div>
            </div>

            <div className="flex gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="flex-1 h-11 rounded-2xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs transition-colors"
              >
                انصراف
              </button>
              <button
                type="submit"
                className="flex-1 h-11 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition-all shadow-md active:scale-98"
              >
                ثبت نشانی
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
