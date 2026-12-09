import type { MetadataRoute } from "next"
import { PRODUCTS } from "@/data/products"
import type { PccProductRaw } from "@/lib/pcc-catalog"

const site = "https://r1offroad.ir"
const publicPaths = ["/", "/products", "/contact", "/calculator", "/account/terms"]

export const dynamic = "force-dynamic"

async function getProductIds(): Promise<string[]> {
  const fallback = PRODUCTS.map(({ id }) => id)
  try {
    const api = new URL(process.env.NEXT_PUBLIC_PCC_API_URL || "/api/v1", site)
    const catalogUrl = new URL(`${api.pathname.replace(/\/$/, "")}/products?limit=50`, api)
    const response = await fetch(catalogUrl, { signal: AbortSignal.timeout(3000) })
    if (!response.ok) return fallback

    const result: { success?: boolean; data?: PccProductRaw[] | { items?: PccProductRaw[] } } =
      await response.json()
    const products = Array.isArray(result.data) ? result.data : result.data?.items
    if (!result.success || !products?.length) return fallback

    const ids = products.map(({ slug, specifications }) => {
      const specs = Array.isArray(specifications) ? specifications : []
      return new Map(specs.map(({ label, value }) => [label, value])).get("frontId") || slug
    }).filter(Boolean)

    return ids.length ? ids : fallback
  } catch {
    return fallback
  }
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const ids = new Set(await getProductIds())
  return [
    ...publicPaths.map((path) => ({ url: site + path })),
    ...Array.from(ids, (id) => ({ url: `${site}/products/${encodeURIComponent(id)}` })),
  ]
}
