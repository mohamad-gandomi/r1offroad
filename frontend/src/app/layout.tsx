import type { Metadata, Viewport } from "next"
import "./globals.css"
import { AppShell } from "@/components/layout/AppShell"
import { BottomNav } from "@/components/layout/BottomNav"
import { MobileKeyboardHandler } from "@/components/layout/MobileKeyboardHandler"
import { ToasterProvider } from "@/components/ui/ToasterProvider"
import { CartProvider } from "@/context/CartContext"
import { AuthProvider } from "@/context/AuthContext"
import { ThemeProvider } from "@/context/ThemeContext"
import { StoreSettingsProvider } from "@/context/StoreSettingsContext"

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: "#09090b",
  interactiveWidget: "resizes-content",
}

export const metadata: Metadata = {
  applicationName: "R1Offroad",
  title: "آروان آفرود | فروشگاه تخصصی تجهیزات کمپینگ، کوه‌نوردی و آفرود (R1)",
  description:
    "مرجع تخصصی خرید چادر سقفی آفرود، تجهیزات ریکاوری، تسمه، پمپ باد دو سیلندر، یخچال خودرویی، کیسه‌خواب پر و لوازم شب‌مانی در طبیعت.",
  appleWebApp: {
    capable: true,
    title: "R1Offroad",
    statusBarStyle: "black-translucent",
  },
  icons: {
    icon: [
      { url: "/icons/icon-192x192.png?v=3", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512x512.png?v=3", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico?v=3",
    apple: "/apple-icon.png?v=3",
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    
    <html lang="fa" dir="rtl" className="dark">
      <body className="min-h-dvh bg-[#f1f5f9] dark:bg-[#09090b] font-sans antialiased text-slate-800 dark:text-zinc-100 transition-colors duration-200">
        <ThemeProvider>
          <AuthProvider>
            <StoreSettingsProvider>
              <CartProvider>
                <MobileKeyboardHandler />
                <AppShell>
                  {children}
                </AppShell>
                <BottomNav />
                <ToasterProvider />
              </CartProvider>
            </StoreSettingsProvider>
          </AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
