import React from "react"
import { Footer } from "@/components/Footer"

interface AppShellProps {
  children: React.ReactNode
  hasBottomNav?: boolean
}

export function AppShell({ children, hasBottomNav = true }: AppShellProps) {
  return (
    <div className="min-h-screen bg-[#f1f3ea]/60 dark:bg-[#050507] flex justify-center selection:bg-red-600 selection:text-white transition-colors duration-200">
      <div className="w-full max-w-app min-h-dvh bg-[#fafafa] dark:bg-[#09090b] text-slate-800 dark:text-zinc-100 relative flex flex-col shadow-2xl overflow-x-hidden border-x border-slate-200/80 dark:border-zinc-800/80 transition-colors duration-200">
        {/* Inner container with generous breathing room */}
        <main className={`flex-1 px-4 pt-4 ${hasBottomNav ? "pb-28" : "pb-8"}`}>
          {children}
        </main>
        <Footer />
      </div>
    </div>
  )
}
