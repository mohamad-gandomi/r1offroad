import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("fa-IR").format(price)
}

export function formatNumber(num: number): string {
  return new Intl.NumberFormat("fa-IR").format(num)
}

export function toPersianDigits(str: string | number): string {
  const farsiDigits = ["۰", "۱", "۲", "۳", "۴", "۵", "۶", "۷", "۸", "۹"]
  return String(str).replace(/[0-9]/g, (w) => farsiDigits[+w])
}
