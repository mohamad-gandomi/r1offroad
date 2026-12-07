"use client"

import React, { useState, useEffect } from "react"
import Link from "next/link"
import { ChevronRight, Package, ChevronLeft, CheckCircle2, Clock, Truck } from "lucide-react"
import { formatPrice } from "@/lib/utils"
import { useAuth } from "@/context/AuthContext"
import { pccRequest } from "@/lib/pcc"

interface Order {
  id: string
  date: string
  status: "pending" | "processing" | "shipped" | "delivered"
  statusLabel: string
  totalPrice: number
  totalItems: number
  itemsSummary: string
}

const MOCK_ORDERS: Order[] = [
  {
    id: "R1-278286",
    date: "امروز ساعت ۲۰:۳۰",
    status: "pending",
    statusLabel: "در انتظار تایید پرداخت",
    totalPrice: 57670000,
    totalItems: 2,
    itemsSummary: "چادر سقفی هاردشل آلومینیومی R1 Pro (۱ عدد) + تسمه ریکاوری ۱۰ تن (۱ عدد)",
  },
  {
    id: "R1-104928",
    date: "۱۵ آبان ۱۴۰۳ ساعت ۱۱:۱۵",
    status: "delivered",
    statusLabel: "تحویل باربری داده شد",
    totalPrice: 11600000,
    totalItems: 2,
    itemsSummary: "پمپ باد دو سیلندر فلزی پرتابل آفرود (۱ عدد) + لایت‌بار منحنی ۱۲۰ وات (۱ عدد)",
  },
]

interface PccOrderRaw {
  id: string
  orderNumber?: string
  createdAt?: string
  status?: string
  totalAmount?: string | number
  items?: { productName?: string; quantity?: number; product?: { name?: string } }[]
}

const STATUS_MAP: Record<string, { status: Order["status"]; label: string }> = {
  PENDING: { status: "pending", label: "در انتظار تایید پرداخت" },
  PROCESSING: { status: "processing", label: "در حال آماده‌سازی" },
  SHIPPED: { status: "shipped", label: "ارسال شده با باربری" },
  DELIVERED: { status: "delivered", label: "تحویل داده شد" },
  COMPLETED: { status: "delivered", label: "تحویل داده شد" },
}

export default function OrdersPage() {
  const { pccToken } = useAuth()
  const [orders, setOrders] = useState<Order[]>(MOCK_ORDERS)
  const [activeTab, setActiveTab] = useState<"current" | "delivered" | "all">("current")

  useEffect(() => {
    if (!pccToken) return
    pccRequest<PccOrderRaw[] | { items?: PccOrderRaw[] }>("/orders/my-orders", {}, pccToken)
      .then((res) => {
        const list = Array.isArray(res) ? res : res?.items || []
        if (list.length > 0) {
          setOrders(
            list.map((o) => {
              const mappedStatus = STATUS_MAP[(o.status || "PENDING").toUpperCase()] || STATUS_MAP.PENDING
              const itemsArr = Array.isArray(o.items) ? o.items : []
              const summary =
                itemsArr
                  .map((i) => `${i.product?.name || i.productName || "کالا"} (${i.quantity || 1} عدد)`)
                  .join(" + ") || "سفارش تجهیزات آروان آفرود"
              return {
                id: o.orderNumber || o.id,
                date: o.createdAt ? new Date(o.createdAt).toLocaleDateString("fa-IR") : "امروز",
                status: mappedStatus.status,
                statusLabel: mappedStatus.label,
                totalPrice: Number(o.totalAmount) || 0,
                totalItems: itemsArr.reduce((acc, i) => acc + (i.quantity || 1), 0) || 1,
                itemsSummary: summary,
              }
            })
          )
        }
      })
      .catch(() => {})
  }, [pccToken])

  const filteredOrders = orders.filter((o) => {
    if (activeTab === "current") return o.status === "pending" || o.status === "processing" || o.status === "shipped"
    if (activeTab === "delivered") return o.status === "delivered"
    return true
  })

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
          <Package className="w-4.5 h-4.5 text-red-600" />
          <span>سفارش‌های من</span>
        </h1>
        <div className="w-9 h-9" />
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-3 gap-1 bg-zinc-900 p-1 rounded-2xl border border-zinc-800">
        <button
          type="button"
          onClick={() => setActiveTab("current")}
          className={`py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === "current"
              ? "bg-red-600 text-white shadow-xs"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          جاری
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("delivered")}
          className={`py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === "delivered"
              ? "bg-red-600 text-white shadow-xs"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          تحویل‌شده
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("all")}
          className={`py-2 text-xs font-bold rounded-xl transition-all ${
            activeTab === "all"
              ? "bg-red-600 text-white shadow-xs"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          همه
        </button>
      </div>

      {/* Orders List */}
      <div className="space-y-3">
        {filteredOrders.length > 0 ? (
          filteredOrders.map((order) => (
            <div
              key={order.id}
              className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 space-y-3 shadow-xs"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-xs font-bold text-zinc-100">
                    سفارش <span className="font-num text-red-400">{order.id}</span>
                  </h3>
                  <span className="text-[10px] text-zinc-500 mt-0.5 block">{order.date}</span>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                    order.status === "pending"
                      ? "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      : "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  }`}
                >
                  {order.statusLabel}
                </span>
              </div>

              <div className="p-3 bg-zinc-950/60 rounded-xl border border-zinc-800/60 text-xs text-zinc-300 leading-relaxed">
                <span className="text-zinc-400 font-bold block mb-1">اقلام سفارش:</span>
                {order.itemsSummary}
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-zinc-800/60">
                <div className="text-xs">
                  <span className="text-zinc-400">مبلغ پرداختی: </span>
                  <strong className="text-zinc-100 font-black text-sm">{formatPrice(order.totalPrice)}</strong>
                  <span className="text-[10px] text-zinc-400 mr-1">تومان</span>
                </div>

                <Link
                  href={`/checkout/success?id=${order.id}&amount=${order.totalPrice}`}
                  className="text-xs font-bold text-red-400 hover:underline flex items-center gap-1"
                >
                  <span>مشاهده جزئیات و فیش</span>
                  <ChevronLeft className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))
        ) : (
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900 p-8 text-center space-y-2 text-xs text-zinc-400">
            سفارشی در این بخش یافت نشد.
          </div>
        )}
      </div>
    </div>
  )
}
