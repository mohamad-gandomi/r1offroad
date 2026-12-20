import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://r1offroad.ir").replace(/\/$/, "")
const API_URL = (
  process.env.PCC_INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_PCC_API_URL ||
  "http://127.0.0.1:4000/api/v1"
).replace(/\/$/, "")

interface RawProduct {
  id: string
  slug: string
  sku?: string
  specifications?: Array<{ label: string; value: string }> | null
}

export async function GET(
  _req: Request,
  context: { params: Promise<{ code: string }> }
) {
  const { code: rawCode } = await context.params
  const code = decodeURIComponent(rawCode || "").trim()
  if (!code) {
    return NextResponse.redirect(`${SITE_URL}/products`, 307)
  }

  try {
    const res = await fetch(`${API_URL}/products?limit=200`, {
      cache: "no-store",
      signal: AbortSignal.timeout(5000),
    })
    if (res.ok) {
      const json = await res.json().catch(() => null)
      const raw = json?.data
      const list: RawProduct[] = Array.isArray(raw) ? raw : raw?.items || []
      const match = list.find((item) => {
        const specs = Array.isArray(item.specifications) ? item.specifications : []
        const frontId = specs.find((s) => s.label === "frontId")?.value
        return (
          item.id === code ||
          (code.length >= 6 && item.id.startsWith(code)) ||
          item.sku === code ||
          item.slug === code ||
          frontId === code
        )
      })
      if (match) {
        const specs = Array.isArray(match.specifications) ? match.specifications : []
        const target = specs.find((s) => s.label === "frontId")?.value || match.slug || match.id
        return NextResponse.redirect(`${SITE_URL}/products/${encodeURIComponent(target)}`, 307)
      }
    }
  } catch {
    // Fall through to products list if lookup fails
  }

  return NextResponse.redirect(`${SITE_URL}/products/${encodeURIComponent(code)}`, 307)
}
