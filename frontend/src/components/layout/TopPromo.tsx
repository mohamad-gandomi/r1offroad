import React from "react"
import { Compass, Flame, ShieldCheck } from "lucide-react"

export function TopPromo() {
  return (
    <div className="w-full bg-[#0a0a0c] text-white py-2 px-3.5 flex items-center justify-between text-xs font-bold border-b border-red-950/60 shadow-xs select-none">
      <div className="flex items-center gap-2">
        <span className="w-6 h-6 rounded-lg bg-red-600 text-white flex items-center justify-center text-[11px] font-black shadow-xs">
          R1
        </span>
        <span className="tracking-tight text-[11px] text-zinc-200">
          تجهیزات آفرود، کمپینگ و خودروهای دودیفرانسیل «آروان آفرود»
        </span>
      </div>
      <span className="text-[10px] bg-red-600/20 text-red-400 border border-red-500/30 px-2 py-0.5 rounded-md font-bold">
        خرید اقساطی اسنپ‌پی
      </span>
    </div>
  )
}
