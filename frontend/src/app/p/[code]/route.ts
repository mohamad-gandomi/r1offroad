import { NextResponse } from "next/server"

export const dynamic = "force-dynamic"

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://r1offroad.ir").replace(/\/$/, "")
const API_URLS = Array.from(
  new Set(
    [
      process.env.PCC_INTERNAL_API_URL,
      "http://127.0.0.1:4000/api/v1",
      process.env.NEXT_PUBLIC_PCC_API_URL,
    ]
      .filter((v): v is string => Boolean(v))
      .map((v) => v.replace(/\/$/, ""))
  )
)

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

  for (const apiUrl of API_URLS) {
    try {
      let page = 1
      let totalPages = 1
      while (page <= totalPages && page <= 50) {
        const res = await fetch(`${apiUrl}/products?page=${page}&limit=100`, {
          cache: "no-store",
          signal: AbortSignal.timeout(5000),
        })
        if (!res.ok) break
        const json = await res.json().catch(() => null)
        const raw = json?.data
        const list: RawProduct[] = Array.isArray(raw) ? raw : raw?.items || []
        if (list.length === 0) break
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
        const nextTotalPages = Number(json?.meta?.totalPages)
        totalPages = Number.isFinite(nextTotalPages) && nextTotalPages > 0 ? nextTotalPages : page
        page += 1
      }
    } catch {
      // Try next API origin
    }
  }

  return NextResponse.redirect(`${SITE_URL}/products/${encodeURIComponent(code)}`, 307)
}
