import React from "react"
import Link from "next/link"
import { ShieldCheck, Truck, Zap } from "lucide-react"

export function WholesaleDiscountBanner() {
  return (
    <section className="relative overflow-hidden my-3 p-3.5 rounded-2xl bg-gradient-to-br from-zinc-950 via-zinc-900 to-black text-white flex items-center justify-between shadow-xs border border-red-950/80">
      {/* Decorative ambient glow */}
      <span
        aria-hidden="true"
        className="absolute -left-6 -bottom-10 w-[110px] h-[110px] rounded-full border-[16px] border-red-600/20 pointer-events-none"
      />

      <div className="relative z-10 space-y-0.5">
        <div className="flex items-center gap-1.5 text-red-500 text-[10.5px] font-bold">
          <Zap className="w-3.5 h-3.5 fill-red-500" />
          <span>خرید اقساطی تجهیزات آفرود و کمپ</span>
        </div>
        <strong className="block text-[13.5px] font-black tracking-tight text-white">
          خرید ۴ قسطه با اسنپ‌پی <span className="text-[11px] font-normal text-zinc-400">(بدون کارمزد و ضامن)</span>
        </strong>
      </div>

      <Link
        href="/products"
        className="relative z-10 rounded-xl bg-red-600 hover:bg-red-700 px-3.5 py-2 text-[11px] font-bold text-white flex items-center gap-1 active:scale-95 transition-all shadow-sm"
      >
        <span>مشاهده اقلام</span>
      </Link>
    </section>
  )
}
