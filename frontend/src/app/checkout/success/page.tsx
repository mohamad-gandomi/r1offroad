"use client"

import React, { useState, useEffect, Suspense } from "react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { formatPrice, toPersianDigits } from "@/lib/utils"
import { useStoreSettings } from "@/context/StoreSettingsContext"
import {
  ChevronRight,
  Copy,
  Check,
  Upload,
  Download,
  Printer,
  Headphones,
  CheckCircle2,
  FileText,
  ShoppingBag,
  Package,
  X,
} from "lucide-react"

interface InvoiceItem {
  id: string
  title: string
  quantity: number
  unitPrice: number
}

interface OrderSnapshot {
  orderId: string
  createdAt: string
  customerName: string
  customerPhone: string
  address: string
  paymentMethod: string
  items: InvoiceItem[]
  subtotal: number
  totalSavings: number
  couponCode?: string
  couponSavings?: number
  totalPayable: number
}

const PAYMENT_LABELS: Record<string, string> = {
  gateway: "پرداخت آنلاین (درگاه بانکی)",
  snapp: "پرداخت اقساطی اسنپ‌پی",
  card: "کارت به کارت بانکی",
  torob: "درگاه امن ترب‌پی",
  instore: "پرداخت حضوری در فروشگاه",
}

function SuccessContent() {
  const { store } = useStoreSettings()
  const searchParams = useSearchParams()
  const [snapshot, setSnapshot] = useState<OrderSnapshot | null>(null)
  const paymentState = searchParams.get("payment")
  const isPaymentPending = paymentState === "pending"
  const orderId = searchParams.get("id") || snapshot?.orderId || searchParams.get("orderId") || "R1-800171"
  const amountParam = parseInt(searchParams.get("amount") || "0", 10)
  const methodParam = searchParams.get("method") || "gateway"
  const [copiedOrder, setCopiedOrder] = useState(false)
  const [copiedCard, setCopiedCard] = useState(false)
  const [receiptFile, setReceiptFile] = useState<string | null>(null)
  const [receiptSent, setReceiptSent] = useState(false)
  const [showInvoiceModal, setShowInvoiceModal] = useState(false)

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("r1offroad_last_order")
      if (raw) {
        const parsed = JSON.parse(raw) as OrderSnapshot
        setSnapshot(parsed)
      }
    } catch {
      // Ignore storage errors
    }
  }, [])

  const displayAmount = snapshot?.totalPayable || amountParam || 58500000
  const displayMethod = PAYMENT_LABELS[snapshot?.paymentMethod || methodParam] || "پرداخت آنلاین"
  const cardNumber = "6037-9975-1234-5678"
  const persianDate = new Date(snapshot?.createdAt || Date.now()).toLocaleDateString("fa-IR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })

  const invoiceItems: InvoiceItem[] =
    snapshot?.items && snapshot.items.length > 0
      ? snapshot.items
      : [
          {
            id: "sample",
            title: "تجهیزات تخصصی آفرود و کمپینگ آروان آفرود",
            quantity: 1,
            unitPrice: displayAmount,
          },
        ]

  const handleCopyOrder = () => {
    navigator.clipboard.writeText(orderId)
    setCopiedOrder(true)
    setTimeout(() => setCopiedOrder(false), 2000)
  }

  const handleCopyCard = () => {
    navigator.clipboard.writeText(cardNumber.replace(/-/g, ""))
    setCopiedCard(true)
    setTimeout(() => setCopiedCard(false), 2000)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) setReceiptFile(file.name)
  }

  const handleDownloadHtmlInvoice = () => {
    const rowsHtml = invoiceItems
      .map(
        (item, idx) => `
        <tr>
          <td style="padding:8px;border:1px solid #d4d4d8;text-align:center;">${toPersianDigits(idx + 1)}</td>
          <td style="padding:8px;border:1px solid #d4d4d8;">${item.title}</td>
          <td style="padding:8px;border:1px solid #d4d4d8;text-align:center;">${toPersianDigits(item.quantity)}</td>
          <td style="padding:8px;border:1px solid #d4d4d8;text-align:left;font-weight:700;">${formatPrice(
            item.unitPrice * item.quantity
          )} تومان</td>
        </tr>`
      )
      .join("")

    const html = `<!DOCTYPE html>
<html lang="fa" dir="rtl">
<head>
  <meta charset="utf-8" />
  <title>فاکتور فروش ${orderId} - آروان آفرود</title>
  <style>
    body { font-family: Tahoma, Arial, sans-serif; background: #fff; color: #111; margin: 24px; }
    .box { max-width: 720px; margin: auto; border: 2px solid #18181b; padding: 20px; }
    .head { display: flex; justify-content: space-between; border-bottom: 2px solid #18181b; padding-bottom: 12px; margin-bottom: 14px; }
    table { width: 100%; border-collapse: collapse; margin-top: 12px; font-size: 13px; }
    th { background: #f4f4f5; padding: 8px; border: 1px solid #d4d4d8; }
    .meta { font-size: 12.5px; line-height: 1.9; background: #fafafa; padding: 10px 14px; border: 1px solid #e4e4e7; }
    .total { margin-top: 14px; text-align: left; font-size: 15px; font-weight: 800; border-top: 2px solid #18181b; padding-top: 10px; }
  </style>
</head>
<body>
  <div class="box">
    <div class="head">
      <div>
        <div style="font-size:18px;font-weight:900;">فروشگاه تخصصی آروان آفرود (R1)</div>
        <div style="font-size:12px;color:#52525b;">تجهیزات کمپینگ، کوه‌نوردی و خودروهای دو دیفرانسیل</div>
      </div>
      <div style="text-align:left;font-size:12.5px;">
        <div>شماره فاکتور: <strong dir="ltr">${orderId}</strong></div>
        <div>تاریخ صدور: <strong>${persianDate}</strong></div>
      </div>
    </div>
    <div class="meta">
      <div>خریدار: <strong>${snapshot?.customerName || "مشتری گرامی"}</strong> &nbsp;|&nbsp; تلفن: <strong dir="ltr">${toPersianDigits(snapshot?.customerPhone || "۰۹۱۲۱۲۳۴۵۶۷")}</strong></div>
      <div>نشانی: ${snapshot?.address || "ثبت‌شده در سامانه"}</div>
      <div>روش پرداخت: ${displayMethod}</div>
    </div>
    <table>
      <thead>
        <tr>
          <th style="width:45px;">ردیف</th>
          <th>شرح کالا</th>
          <th style="width:65px;">تعداد</th>
          <th style="width:150px;">مبلغ کل</th>
        </tr>
      </thead>
      <tbody>${rowsHtml}</tbody>
    </table>
    <div class="total">مبلغ نهایی قابل پرداخت: ${formatPrice(displayAmount)} تومان</div>
  </div>
  <script>window.onload = () => window.print()</script>
</body>
</html>`

    const blob = new Blob([html], { type: "text/html;charset=utf-8" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `invoice-${orderId}.html`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-4 pb-20">
      {/* Top Header */}
      <div className="flex items-center justify-between py-1 print:hidden">
        <Link
          href="/"
          className="w-9 h-9 rounded-xl border border-slate-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-center text-slate-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400 transition-colors shadow-2xs"
          title="بازگشت به خانه"
        >
          <ChevronRight className="w-5 h-5" />
        </Link>
        <h1 className="text-[15px] font-black text-slate-900 dark:text-zinc-100">تأیید و پیگیری سفارش</h1>
        <div className="w-9 h-9" />
      </div>

      {/* 1. Hero Thank You Card (Don't Make Me Think) */}
      <div className={`rounded-3xl border p-5 text-center space-y-3.5 shadow-sm print:hidden ${isPaymentPending ? "border-amber-500/40 bg-gradient-to-b from-amber-950/30 to-zinc-900/95" : "border-emerald-500/30 bg-gradient-to-b from-emerald-950/30 to-zinc-900/95"}`}>
        <div className={`w-16 h-16 rounded-full border-2 flex items-center justify-center mx-auto ${isPaymentPending ? "bg-amber-500/15 border-amber-500 text-amber-400" : "bg-emerald-500/15 border-emerald-500 text-emerald-400 shadow-[0_0_24px_rgba(16,185,129,0.25)]"}`}>
          <CheckCircle2 className="w-8 h-8" />
        </div>

        <div className="space-y-1">
          <h2 className="text-[17px] font-black text-white">
            {isPaymentPending ? "پرداخت آنلاین تکمیل نشد" : "سفارش شما با موفقیت ثبت شد"}
          </h2>
          <p className="text-[11.5px] text-zinc-300 leading-relaxed max-w-xs mx-auto">
            {isPaymentPending
              ? "در صورتی که مبلغی از حساب شما کسر شده باشد، حداکثر تا ۷۲ ساعت به صورت خودکار به حسابتان بازگشت داده می‌شود."
              : methodParam === "card"
                ? "برای نهایی شدن ارسال، لطفاً مبلغ فاکتور را کارت‌به‌کارت کرده و تصویر فیش را در پایین بارگذاری کنید."
                : "سفارش شما در صف آماده‌سازی انبار قرار گرفت و کد رهگیری برایتان پیامک خواهد شد."}
          </p>
        </div>

        {/* Order Number Copy Pill */}
        <div className="inline-flex items-center gap-2.5 bg-zinc-950 border border-zinc-800 rounded-2xl px-4 py-2">
          <span className="text-[11px] text-zinc-400">کد پیگیری:</span>
          <span className="font-num font-black text-sm text-red-400 tracking-wider" dir="ltr">
            {orderId}
          </span>
          <button
            type="button"
            onClick={handleCopyOrder}
            className="text-[10.5px] font-bold text-zinc-300 hover:text-white bg-zinc-800 px-2 py-0.5 rounded-lg flex items-center gap-1 transition-colors"
          >
            {copiedOrder ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            <span>{copiedOrder ? "کپی شد" : "کپی"}</span>
          </button>
        </div>

        {/* Key Summary Strip */}
        <div className="grid grid-cols-2 gap-2 pt-1 text-right">
          <div className="rounded-xl bg-zinc-950/70 border border-zinc-800/80 p-2.5">
            <span className="text-[10px] text-zinc-400 block">مبلغ فاکتور</span>
            <span className="text-[13px] font-black text-white font-num">
              {formatPrice(displayAmount)} <span className="text-[10px] font-normal text-zinc-400">تومان</span>
            </span>
          </div>
          <div className="rounded-xl bg-zinc-950/70 border border-zinc-800/80 p-2.5">
            <span className="text-[10px] text-zinc-400 block">شیوه پرداخت</span>
            <span className="text-[11px] font-bold text-zinc-200 truncate block">{displayMethod}</span>
          </div>
        </div>
      </div>

      {/* 2. Primary Actions: Download / View Machine White Invoice */}
      <div className="grid grid-cols-2 gap-2.5 print:hidden">
        <button
          type="button"
          onClick={() => setShowInvoiceModal(true)}
          className="h-12 rounded-2xl bg-white hover:bg-zinc-100 text-zinc-900 font-black text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95"
        >
          <FileText className="w-4 h-4 text-red-600" />
          <span>مشاهده و دانلود فاکتور</span>
        </button>

        <Link
          href="/products"
          className="h-12 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-sm transition-all active:scale-95"
        >
          <ShoppingBag className="w-4 h-4" />
          <span>بازگشت به فروشگاه</span>
        </Link>
      </div>

      {/* 3. Card-to-Card Section (Only if Card payment selected) */}
      {methodParam === "card" && (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-900/90 p-4 space-y-3.5 shadow-xs print:hidden">
          <div>
            <h3 className="text-xs font-bold text-zinc-100">اطلاعات کارت‌به‌کارت آروان آفرود</h3>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              مبلغ را به شماره کارت زیر واریز و تصویر فیش را ارسال نمایید:
            </p>
          </div>

          <div className="rounded-2xl bg-zinc-950 border border-zinc-800 p-3.5 flex items-center justify-between gap-2">
            <div>
              <span className="font-num text-zinc-100 font-bold tracking-widest text-xs block" dir="ltr">
                {toPersianDigits(cardNumber)}
              </span>
              <span className="text-[10.5px] text-zinc-400 mt-0.5 block">به نام حسام عبوسی — بانک ملی</span>
            </div>
            <button
              type="button"
              onClick={handleCopyCard}
              className="text-[11px] font-bold text-white bg-red-600 hover:bg-red-700 px-3 py-1.5 rounded-xl flex items-center gap-1 transition-colors shrink-0"
            >
              {copiedCard ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copiedCard ? "کپی شد" : "کپی کارت"}</span>
            </button>
          </div>

          {receiptSent ? (
            <div className="rounded-2xl bg-emerald-500/10 border border-emerald-500/30 p-3.5 text-center space-y-1">
              <div className="flex items-center justify-center gap-1.5 text-emerald-400 font-bold text-xs">
                <CheckCircle2 className="w-4 h-4" />
                <span>فیش واریز با موفقیت ثبت شد</span>
              </div>
              <p className="text-[10.5px] text-zinc-400">
                رسید شما توسط امور مالی R1 بررسی و وضعیت سفارش به‌روزرسانی می‌شود.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              <label className="border-2 border-dashed border-zinc-800 hover:border-zinc-700 bg-zinc-950/60 rounded-2xl p-4 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors text-center">
                <input
                  type="file"
                  accept="image/*,application/pdf"
                  onChange={handleFileChange}
                  className="hidden"
                />
                <Upload className="w-5 h-5 text-red-400" />
                <span className="text-xs font-bold text-zinc-200">
                  {receiptFile ? receiptFile : "انتخاب تصویر فیش واریزی"}
                </span>
              </label>

              {receiptFile && (
                <button
                  type="button"
                  onClick={() => setReceiptSent(true)}
                  className="w-full h-11 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition-colors"
                >
                  تایید و ارسال فیش واریزی
                </button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 4. Secondary Links */}
      <div className="grid grid-cols-2 gap-2.5 print:hidden">
        <Link
          href="/account/orders"
          className="h-10 rounded-xl border border-zinc-800 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 text-[11.5px] font-bold flex items-center justify-center gap-1.5 transition-colors"
        >
          <Package className="w-3.5 h-3.5 text-red-400" />
          <span>سفارش‌های من</span>
        </Link>
        <Link
          href="/account/support"
          className="h-10 rounded-xl border border-zinc-800 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-200 text-[11.5px] font-bold flex items-center justify-center gap-1.5 transition-colors"
        >
          <Headphones className="w-3.5 h-3.5 text-red-400" />
          <span>ارتباط با پشتیبانی</span>
        </Link>
      </div>

      {/* ================= CLEAN WHITE MACHINE-STYLE INVOICE MODAL ================= */}
      {showInvoiceModal && (
        <div className="fixed inset-0 z-[100] bg-black/85 backdrop-blur-sm flex items-center justify-center p-3 overflow-y-auto">
          <div className="w-full max-w-md bg-white text-zinc-900 rounded-2xl shadow-2xl overflow-hidden animate-in zoom-in-95 duration-200">
            {/* Modal Top Toolbar (hidden on print) */}
            <div className="bg-zinc-100 border-b border-zinc-200 px-4 py-2.5 flex items-center justify-between print:hidden">
              <span className="text-xs font-black text-zinc-800">پیش‌نمایش فاکتور فروش</span>
              <button
                type="button"
                onClick={() => setShowInvoiceModal(false)}
                className="w-7 h-7 rounded-lg bg-white border border-zinc-300 flex items-center justify-center text-zinc-600 hover:text-black"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* White Machine Invoice Body */}
            <div className="p-5 space-y-4 font-num text-[11.5px]" id="machine-invoice">
              <div className="flex items-start justify-between border-b-2 border-zinc-900 pb-3">
                <div>
                  <div className="text-[15px] font-black text-zinc-950">{store.name}</div>
                  <div className="text-[10px] text-zinc-600">تجهیزات تخصصی خودرو، کمپینگ و آفرود</div>
                </div>
                <div className="text-left text-[10.5px] space-y-0.5">
                  <div>
                    شماره فاکتور: <strong dir="ltr" className="font-num">{orderId}</strong>
                  </div>
                  <div>
                    تاریخ: <strong>{persianDate}</strong>
                  </div>
                </div>
              </div>

              <div className="bg-zinc-50 border border-zinc-200 rounded-lg p-2.5 space-y-1 text-[10.5px]">
                <div className="flex justify-between">
                  <span>خریدار: <strong>{snapshot?.customerName || "مشتری گرامی"}</strong></span>
                  <span dir="ltr" className="font-num font-bold">
                    {toPersianDigits(snapshot?.customerPhone || "۰۹۱۲۱۲۳۴۵۶۷")}
                  </span>
                </div>
                <div className="text-zinc-600">نشانی: {snapshot?.address || "ثبت‌شده در سفارش"}</div>
                <div className="text-zinc-600">پرداخت: {displayMethod}</div>
              </div>

              {/* Machine-style Table */}
              <table className="w-full border-collapse text-[10.5px]">
                <thead>
                  <tr className="bg-zinc-100 text-zinc-900">
                    <th className="border border-zinc-300 py-1.5 px-1.5 text-center w-8">#</th>
                    <th className="border border-zinc-300 py-1.5 px-2 text-right">شرح کالا</th>
                    <th className="border border-zinc-300 py-1.5 px-1.5 text-center w-10">تعداد</th>
                    <th className="border border-zinc-300 py-1.5 px-2 text-left w-24">جمع (تومان)</th>
                  </tr>
                </thead>
                <tbody>
                  {invoiceItems.map((item, idx) => (
                    <tr key={item.id + idx}>
                      <td className="border border-zinc-300 py-1.5 px-1.5 text-center">
                        {toPersianDigits(idx + 1)}
                      </td>
                      <td className="border border-zinc-300 py-1.5 px-2 font-medium leading-snug">
                        {item.title}
                      </td>
                      <td className="border border-zinc-300 py-1.5 px-1.5 text-center font-bold">
                        {toPersianDigits(item.quantity)}
                      </td>
                      <td className="border border-zinc-300 py-1.5 px-2 text-left font-bold">
                        {formatPrice(item.unitPrice * item.quantity)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="border-t-2 border-zinc-900 pt-2.5 space-y-1 text-[11px]">
                {snapshot?.couponSavings && snapshot.couponSavings > 0 ? (
                  <div className="flex justify-between text-emerald-700 font-bold">
                    <span>تخفیف کد ({snapshot.couponCode}):</span>
                    <span>- {formatPrice(snapshot.couponSavings)} تومان</span>
                  </div>
                ) : null}
                <div className="flex justify-between text-[13px] font-black text-zinc-950">
                  <span>جمع کل قابل پرداخت:</span>
                  <span>{formatPrice(displayAmount)} تومان</span>
                </div>
              </div>

              <div className="text-center text-[9.5px] text-zinc-500 border-t border-dashed border-zinc-300 pt-2">
                از خرید شما سپاسگزاریم — پشتیبانی: <span className="font-num">{toPersianDigits(store.phone)}</span>
              </div>
            </div>

            {/* Print & Download Actions (hidden on print) */}
            <div className="bg-zinc-100 border-t border-zinc-200 p-3 flex items-center gap-2 print:hidden">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex-1 h-10 rounded-xl bg-zinc-900 hover:bg-black text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Printer className="w-4 h-4" />
                <span>چاپ / ذخیره PDF</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadHtmlInvoice}
                className="flex-1 h-10 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold flex items-center justify-center gap-1.5"
              >
                <Download className="w-4 h-4" />
                <span>دانلود فاکتور</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default function CheckoutSuccessPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-xs text-zinc-500">در حال بارگذاری...</div>}>
      <SuccessContent />
    </Suspense>
  )
}
