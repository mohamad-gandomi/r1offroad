import type { MetadataRoute } from "next"
import { PRODUCTS } from "@/data/products"

export const dynamic = "force-dynamic"

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://r1offroad.ir").replace(/\/$/, "")
const API_URL = (
  process.env.PCC_INTERNAL_API_URL ||
  process.env.NEXT_PUBLIC_PCC_API_URL ||
  "https://r1offroad.ir/api/v1"
).replace(/\/$/, "")

interface RawSitemapProduct {
  id: string
  slug: string
  updatedAt?: string
  specifications?: Array<{ label: string; value: string }> | null
}

async function getProductEntries(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const seen = new Set<string>()
  const entries: MetadataRoute.Sitemap = []

  try {
    let page = 1
    let totalPages = 1
    while (page <= totalPages && page <= 50) {
      const res = await fetch(`${API_URL}/products?page=${page}&limit=100`, {
        cache: "no-store",
        signal: AbortSignal.timeout(5000),
      })
      if (!res.ok) break
      const json = await res.json().catch(() => null)
      const raw = json?.data
      const list: RawSitemapProduct[] = Array.isArray(raw) ? raw : raw?.items || []
      if (list.length === 0) break
      for (const item of list) {
        const specs = Array.isArray(item.specifications) ? item.specifications : []
        const frontId = specs.find((s) => s.label === "frontId")?.value || item.slug || item.id
        if (!frontId || seen.has(frontId)) continue
        seen.add(frontId)
        entries.push({
          url: `${SITE_URL}/products/${encodeURIComponent(frontId)}`,
          lastModified: item.updatedAt ? new Date(item.updatedAt) : now,
          changeFrequency: "weekly",
          priority: 0.8,
        })
      }
      const nextTotalPages = Number(json?.meta?.totalPages)
      totalPages = Number.isFinite(nextTotalPages) && nextTotalPages > 0 ? nextTotalPages : page
      page += 1
    }
  } catch {
    // Fall back to static product list below if API is unavailable
  }

  if (entries.length === 0) {
    for (const product of PRODUCTS) {
      const id = product.id || product.slug
      if (!id || seen.has(id)) continue
      seen.add(id)
      entries.push({
        url: `${SITE_URL}/products/${encodeURIComponent(id)}`,
        lastModified: now,
        changeFrequency: "weekly",
        priority: 0.8,
      })
    }
  }

  return entries
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()
  const staticPages: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/products`,
      lastModified: now,
      changeFrequency: "daily",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/calculator`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/contact`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.6,
    },
  ]

  const productPages = await getProductEntries()
  return [...staticPages, ...productPages]
}
