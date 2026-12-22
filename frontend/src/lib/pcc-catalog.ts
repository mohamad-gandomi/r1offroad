"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import { PRODUCTS, Product } from "@/data/products"
import { PccPageMeta, pccRequest, pccRequestWithMeta } from "@/lib/pcc"

interface PccSpec {
  label: string
  value: string
}

interface PccImage {
  url: string
  isPrimary?: boolean
}

export interface PccCategoryRaw {
  id: string
  name: string
  slug: string
  parentId?: string | null
  displayOrder?: number
}

export interface PccCategoryNode {
  id: string
  name: string
  slug: string
  displayOrder: number
  children: { id: string; name: string; slug: string }[]
}

export interface PccVariantRaw {
  id: string
  sku: string
  price?: string | number | null
  compareAtPrice?: string | number | null
  stockQuantity?: number
  isActive?: boolean
  image?: string | null
  attributeValues?: Array<{
    attributeValue?: {
      name?: string
      value?: string
      colorHex?: string | null
      attribute?: { name?: string }
    }
  }>
  attributes?:
    | Array<{
        value?: {
          name?: string
          value?: string
          attribute?: { name?: string }
        }
      }>
    | Record<string, string>
}

export interface PccProductRaw {
  id: string
  name: string
  slug: string
  sku: string
  productType?: string
  description?: string | null
  shortDescription?: string | null
  basePrice: string | number
  salePrice?: string | number | null
  stockQuantity?: number
  dimensions?: string | null
  weight?: string | number | null
  specifications?: PccSpec[] | null
  variants?: PccVariantRaw[]
  category?: {
    id: string
    name: string
    slug: string
  } | null
  images?: PccImage[]
}

export type CatalogProduct = Product & {
  pccId?: string
  pccProductType?: string
  subcategorySlug?: string
  subcategoryLabel?: string
  gallery?: string[]
}

export const DEFAULT_PCC_CATEGORIES: PccCategoryNode[] = [
  {
    id: "furniture",
    slug: "furniture",
    name: "میز و صندلی",
    displayOrder: 1,
    children: [
      { id: "camping-chair", slug: "camping-chair", name: "صندلی تاشو" },
      { id: "camping-table", slug: "camping-table", name: "میز کمپینگ" },
    ],
  },
  {
    id: "lighting",
    slug: "lighting",
    name: "نور و روشنایی",
    displayOrder: 2,
    children: [
      { id: "led-lightbar", slug: "led-lightbar", name: "لایت‌بار آفرود" },
      { id: "camp-lantern", slug: "camp-lantern", name: "چراغ قوه و هدلامپ" },
    ],
  },
  {
    id: "tent",
    slug: "tent",
    name: "چادر و تجهیزات خواب",
    displayOrder: 3,
    children: [
      { id: "rooftop-tent", slug: "rooftop-tent", name: "چادر سقفی" },
      { id: "sleeping-bag", slug: "sleeping-bag", name: "کیسه‌خواب و زیرانداز" },
    ],
  },
  {
    id: "recovery",
    slug: "recovery",
    name: "تجهیزات خودرو و آفرود",
    displayOrder: 4,
    children: [
      { id: "snatch-strap", slug: "snatch-strap", name: "تسمه و وینچ ریکاوری" },
      { id: "air-compressor", slug: "air-compressor", name: "پمپ باد آفرود" },
    ],
  },
  {
    id: "kitchen",
    slug: "kitchen",
    name: "آشپزی، فلاسک و ظروف",
    displayOrder: 5,
    children: [
      { id: "car-fridge", slug: "car-fridge", name: "یخچال خودرویی" },
      { id: "stove-cookware", slug: "stove-cookware", name: "اجاق، فلاسک و ظروف" },
    ],
  },
  {
    id: "storage",
    slug: "storage",
    name: "چاقو و ابزار",
    displayOrder: 6,
    children: [
      { id: "jerry-can", slug: "jerry-can", name: "گالن و مخازن" },
      { id: "knives-tools", slug: "knives-tools", name: "چاقو، تبر و ابزار" },
    ],
  },
]

const PRODUCT_SUBCATEGORY_FALLBACK: Record<string, { parent: Product["category"]; sub: string }> = {
  "r1-rooftop-tent-hard": { parent: "tent", sub: "rooftop-tent" },
  "r1-sleeping-bag-down-15": { parent: "tent", sub: "sleeping-bag" },
  "r1-snatch-strap-10t": { parent: "recovery", sub: "snatch-strap" },
  "r1-compressor-dual-cylinder": { parent: "recovery", sub: "air-compressor" },
  "r1-fridge-compressor-35l": { parent: "kitchen", sub: "car-fridge" },
  "r1-lightbar-curved-120w": { parent: "lighting", sub: "led-lightbar" },
  "r1-camp-chair-moon": { parent: "furniture", sub: "camping-chair" },
  "r1-jerry-can-fuel-20l": { parent: "storage", sub: "jerry-can" },
}

const VALID_CATEGORIES = new Set<Product["category"]>([
  "tent",
  "furniture",
  "lighting",
  "recovery",
  "kitchen",
  "backpack",
  "storage",
])

export function buildCategoryTree(rawList: PccCategoryRaw[]): PccCategoryNode[] {
  const byId = new Map(rawList.map((c) => [c.id, c]))
  const roots = rawList
    .filter((c) => !c.parentId)
    .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))

  return roots.map((root) => ({
    id: root.id,
    name: root.name,
    slug: root.slug,
    displayOrder: root.displayOrder ?? 0,
    children: rawList
      .filter((c) => c.parentId === root.id && byId.has(root.id))
      .sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
      .map((child) => ({ id: child.id, name: child.name, slug: child.slug })),
  }))
}

export function mapPccProduct(
  raw: PccProductRaw,
  subToParentSlug?: Map<string, { slug: string; name: string }>
): CatalogProduct {
  const specsList = Array.isArray(raw.specifications) ? raw.specifications : []
  const specMap = new Map(specsList.map((s) => [s.label, s.value]))

  const frontId = specMap.get("frontId") || raw.slug
  const localMatch = PRODUCTS.find((p) => p.id === frontId || p.slug === raw.slug)

  const activeRawVariants = Array.isArray(raw.variants)
    ? raw.variants.filter((v) => v.isActive !== false)
    : []
  const variantPrices = activeRawVariants
    .map((v) => Number(v.price))
    .filter((n) => Number.isFinite(n) && n > 0)
  const basePrice = Number(raw.basePrice) || (variantPrices.length > 0 ? Math.min(...variantPrices) : 0) || localMatch?.basePrice || 0
  const salePrice = raw.salePrice ? Number(raw.salePrice) : null
  const effectiveBasePrice = salePrice && salePrice < basePrice ? salePrice : basePrice
  const mappedVariants =
    activeRawVariants.length > 0
      ? activeRawVariants.map((v) => {
          let attrLabel = ""
          if (Array.isArray(v.attributeValues) && v.attributeValues.length > 0) {
            attrLabel = v.attributeValues
              .map((a) => a?.attributeValue?.name || a?.attributeValue?.value)
              .filter(Boolean)
              .join(" / ")
          } else if (Array.isArray(v.attributes)) {
            attrLabel = v.attributes
              .map((a) => a?.value?.name || a?.value?.value)
              .filter(Boolean)
              .join(" / ")
          } else if (v.attributes && typeof v.attributes === "object") {
            attrLabel = Object.values(v.attributes).filter(Boolean).join(" / ")
          }
          const vPrice = Number(v.price)
          const priceAddon = Number.isFinite(vPrice) && vPrice > 0 ? vPrice - effectiveBasePrice : 0
          return {
            id: v.id,
            pccVariantId: v.id,
            name: attrLabel || v.sku,
            priceAddon,
            description: v.stockQuantity !== undefined ? `موجودی: ${v.stockQuantity}` : v.sku,
            image: v.image || undefined,
          }
        })
      : raw.productType && raw.productType !== "SIMPLE"
        ? []
        : localMatch?.variants
  const discountPercent =
    salePrice && salePrice < basePrice
      ? Math.round(((basePrice - salePrice) / basePrice) * 100)
      : localMatch?.discountPercent

  const rawCatSlug = raw.category?.slug || ""
  const parentInfo = rawCatSlug ? subToParentSlug?.get(rawCatSlug) : undefined
  const fallbackInfo = PRODUCT_SUBCATEGORY_FALLBACK[frontId]

  const resolvedRootSlug = (parentInfo?.slug ||
    (VALID_CATEGORIES.has(rawCatSlug as Product["category"]) ? rawCatSlug : undefined) ||
    fallbackInfo?.parent ||
    localMatch?.category ||
    "recovery") as Product["category"]

  const specs: Record<string, string> = {}
  for (const s of specsList) {
    if (!["frontId", "brand", "warranty", "material"].includes(s.label)) {
      specs[s.label] = s.value
    }
  }

  return {
    pccId: raw.id,
    pccProductType: raw.productType,
    id: frontId,
    slug: raw.slug,
    title: raw.name,
    subtitle: raw.shortDescription || localMatch?.subtitle || "",
    category: resolvedRootSlug,
    categoryLabel: parentInfo?.name || raw.category?.name || localMatch?.categoryLabel || "تجهیزات آفرود",
    subcategorySlug: parentInfo ? rawCatSlug : fallbackInfo?.sub,
    subcategoryLabel: parentInfo ? raw.category?.name : undefined,
    brand: specMap.get("brand") || localMatch?.brand || "R1 Offroad",
    basePrice,
    discountPercent,
    inStock: (raw.stockQuantity ?? 1) > 0,
    rating: localMatch?.rating ?? 4.8,
    reviewsCount: localMatch?.reviewsCount ?? 12,
    warranty: specMap.get("warranty") || localMatch?.warranty || "۱۲ ماه گارانتی اصالت و سلامت فیزیکی",
    image: raw.images?.[0]?.url || localMatch?.image || "/images/products/rooftop-tent.webp",
    gallery: raw.images && raw.images.length > 0 ? raw.images.map((img) => img.url) : undefined,
    weightKg: Number(raw.weight) || localMatch?.weightKg || 1,
    material: specMap.get("material") || localMatch?.material || "",
    dimensions: raw.dimensions || localMatch?.dimensions || "",
    specs: Object.keys(specs).length > 0 ? specs : localMatch?.specs || {},
    features: localMatch?.features || [],
    variants: mappedVariants,
    description: raw.description || localMatch?.description || "",
  }
}

export type CatalogSortBy = "default" | "price-asc" | "price-desc"

export interface FetchPccProductsOptions {
  page?: number
  limit?: number
  categorySlug?: string
  search?: string
  minPrice?: number | null
  maxPrice?: number | null
  sortBy?: CatalogSortBy
  signal?: AbortSignal
}

function buildSubToParentMap(tree: PccCategoryNode[]): Map<string, { slug: string; name: string }> {
  const subToParent = new Map<string, { slug: string; name: string }>()
  for (const root of tree) {
    for (const child of root.children) {
      subToParent.set(child.slug, { slug: root.slug, name: root.name })
    }
  }
  return subToParent
}

function buildProductsQueryString(options: FetchPccProductsOptions): string {
  const params = new URLSearchParams()
  const page = options.page && options.page > 0 ? Math.floor(options.page) : 1
  const limit = options.limit && options.limit > 0 ? Math.min(100, Math.floor(options.limit)) : 12
  params.set("page", String(page))
  params.set("limit", String(limit))
  if (options.categorySlug && options.categorySlug !== "all") {
    params.set("categorySlug", options.categorySlug)
  }
  if (options.search && options.search.trim() !== "") {
    params.set("search", options.search.trim())
  }
  if (options.minPrice !== null && options.minPrice !== undefined && Number.isFinite(options.minPrice)) {
    params.set("minPrice", String(Math.max(0, options.minPrice)))
  }
  if (options.maxPrice !== null && options.maxPrice !== undefined && Number.isFinite(options.maxPrice)) {
    params.set("maxPrice", String(Math.max(0, options.maxPrice)))
  }
  if (options.sortBy === "price-asc") {
    params.set("sortBy", "price_asc")
  } else if (options.sortBy === "price-desc") {
    params.set("sortBy", "price_desc")
  } else {
    params.set("sortBy", "newest")
  }
  return params.toString()
}

function dedupeCatalogProducts(items: CatalogProduct[]): CatalogProduct[] {
  const seen = new Set<string>()
  const result: CatalogProduct[] = []
  for (const item of items) {
    const key = item.pccId || item.id
    if (seen.has(key)) continue
    seen.add(key)
    result.push(item)
  }
  return result
}

async function fetchAllPccProductsRaw(
  options: Omit<FetchPccProductsOptions, "page" | "limit"> = {}
): Promise<{ items: PccProductRaw[]; meta: PccPageMeta }> {
  const all: PccProductRaw[] = []
  let page = 1
  let totalPages = 1
  let total = 0
  while (page <= totalPages && page <= 50) {
    const qs = buildProductsQueryString({ ...options, page, limit: 100 })
    const res = await pccRequestWithMeta<PccProductRaw[] | { items?: PccProductRaw[] }>(
      `/products?${qs}`,
      options.signal ? { signal: options.signal } : undefined
    )
    const list = Array.isArray(res.data) ? res.data : res.data?.items || []
    all.push(...list)
    if (res.meta) {
      total = res.meta.total
      totalPages = Math.max(1, res.meta.totalPages || 1)
    } else {
      total = all.length
      break
    }
    if (list.length === 0) break
    page += 1
  }
  return {
    items: all,
    meta: { total: Math.max(total, all.length), page: 1, limit: 100, totalPages: 1 },
  }
}

export async function fetchPccProductsPage(
  options: FetchPccProductsOptions = {},
  subToParent?: Map<string, { slug: string; name: string }>
): Promise<{ products: CatalogProduct[]; meta: PccPageMeta }> {
  const qs = buildProductsQueryString(options)
  const res = await pccRequestWithMeta<PccProductRaw[] | { items?: PccProductRaw[] }>(
    `/products?${qs}`,
    options.signal ? { signal: options.signal } : undefined
  )
  const list = Array.isArray(res.data) ? res.data : res.data?.items || []
  const mapped = list.map((item) => mapPccProduct(item, subToParent))
  const page = res.meta?.page ?? options.page ?? 1
  const limit = res.meta?.limit ?? options.limit ?? 12
  const total = res.meta?.total ?? mapped.length
  const totalPages = res.meta?.totalPages ?? Math.max(1, Math.ceil(total / limit))
  return {
    products: mapped,
    meta: { total, page, limit, totalPages },
  }
}

export async function fetchPccProducts(): Promise<CatalogProduct[]> {
  const [catData, prodRes] = await Promise.all([
    pccRequest<PccCategoryRaw[]>("/categories").catch(() => [] as PccCategoryRaw[]),
    fetchAllPccProductsRaw(),
  ])
  const tree = buildCategoryTree(Array.isArray(catData) ? catData : [])
  const subToParent = buildSubToParentMap(tree)
  return dedupeCatalogProducts(prodRes.items.map((item) => mapPccProduct(item, subToParent)))
}

const INITIAL_LOCAL_PRODUCTS: CatalogProduct[] = PRODUCTS.map((p) => {
  const fb = PRODUCT_SUBCATEGORY_FALLBACK[p.id]
  return {
    ...p,
    category: fb?.parent || p.category,
    subcategorySlug: fb?.sub,
  }
})

/**
 * Starts immediately with local products & categories (0ms render) and syncs full live catalog + hierarchy from PCC.
 */
export function usePccCatalog() {
  const [products, setProducts] = useState<CatalogProduct[]>(INITIAL_LOCAL_PRODUCTS)
  const [categories, setCategories] = useState<PccCategoryNode[]>(DEFAULT_PCC_CATEGORIES)
  const [isSynced, setIsSynced] = useState(false)

  useEffect(() => {
    let active = true
    Promise.all([
      pccRequest<PccCategoryRaw[]>("/categories").catch(() => null),
      fetchAllPccProductsRaw().catch(() => null),
    ])
      .then(([catData, prodRes]) => {
        if (!active) return
        let subToParent = new Map<string, { slug: string; name: string }>()
        if (Array.isArray(catData) && catData.length > 0) {
          const tree = buildCategoryTree(catData)
          if (tree.length > 0) {
            setCategories(tree)
            subToParent = buildSubToParentMap(tree)
          }
        }
        const list = prodRes?.items || []
        if (list.length > 0) {
          setProducts(dedupeCatalogProducts(list.map((item) => mapPccProduct(item, subToParent))))
          setIsSynced(true)
        }
      })
      .catch(() => {
        // Keep local fallback silently
      })
    return () => {
      active = false
    }
  }, [])

  return { products, categories, isSynced }
}

export interface UseInfinitePccProductsOptions {
  pageSize?: number
  categorySlug?: string
  search?: string
  minPrice?: number | null
  maxPrice?: number | null
  sortBy?: CatalogSortBy
  loadAll?: boolean
}

/**
 * Server-paginated catalog hook for automatic infinite scroll.
 * Automatically fetches remaining pages when `loadAll` is true (e.g. client-only filters).
 */
export function useInfinitePccProducts({
  pageSize = 12,
  categorySlug,
  search,
  minPrice = null,
  maxPrice = null,
  sortBy = "default",
  loadAll = false,
}: UseInfinitePccProductsOptions = {}) {
  const [products, setProducts] = useState<CatalogProduct[]>(INITIAL_LOCAL_PRODUCTS)
  const [categories, setCategories] = useState<PccCategoryNode[]>(DEFAULT_PCC_CATEGORIES)
  const [total, setTotal] = useState<number>(INITIAL_LOCAL_PRODUCTS.length)
  const [page, setPage] = useState<number>(1)
  const [totalPages, setTotalPages] = useState<number>(1)
  const [isSynced, setIsSynced] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [isLoadingMore, setIsLoadingMore] = useState(false)

  const subToParentRef = useRef<Map<string, { slug: string; name: string }>>(new Map())
  const categoriesLoadedRef = useRef(false)
  const reqIdRef = useRef(0)
  const loadingMoreRef = useRef(false)

  const hasMore = isSynced && !loadAll && page < totalPages

  // Load categories once
  useEffect(() => {
    if (categoriesLoadedRef.current) return
    let active = true
    pccRequest<PccCategoryRaw[]>("/categories")
      .then((catData) => {
        if (!active || !Array.isArray(catData) || catData.length === 0) return
        const tree = buildCategoryTree(catData)
        if (tree.length > 0) {
          categoriesLoadedRef.current = true
          subToParentRef.current = buildSubToParentMap(tree)
          setCategories(tree)
        }
      })
      .catch(() => {
        // Keep default categories silently
      })
    return () => {
      active = false
    }
  }, [])

  // Fetch page 1 (or all pages when client-only filters are active) whenever query changes
  useEffect(() => {
    const reqId = ++reqIdRef.current
    const controller = new AbortController()
    loadingMoreRef.current = false
    setIsLoading(true)
    setIsLoadingMore(false)

    const run = async () => {
      try {
        if (loadAll) {
          const allRes = await fetchAllPccProductsRaw({
            categorySlug,
            search,
            minPrice,
            maxPrice,
            sortBy,
            signal: controller.signal,
          })
          if (reqIdRef.current !== reqId) return
          const mapped = dedupeCatalogProducts(
            allRes.items.map((item) => mapPccProduct(item, subToParentRef.current))
          )
          setProducts(mapped)
          setTotal(allRes.meta.total)
          setPage(1)
          setTotalPages(1)
          setIsSynced(true)
        } else {
          const res = await fetchPccProductsPage(
            {
              page: 1,
              limit: pageSize,
              categorySlug,
              search,
              minPrice,
              maxPrice,
              sortBy,
              signal: controller.signal,
            },
            subToParentRef.current
          )
          if (reqIdRef.current !== reqId) return
          setProducts(dedupeCatalogProducts(res.products))
          setTotal(res.meta.total)
          setPage(res.meta.page)
          setTotalPages(res.meta.totalPages)
          setIsSynced(true)
        }
      } catch (err) {
        if ((err as { name?: string })?.name === "AbortError") return
        // Keep existing products on transient error
      } finally {
        if (reqIdRef.current === reqId) {
          setIsLoading(false)
        }
      }
    }

    run()
    return () => {
      controller.abort()
    }
  }, [pageSize, categorySlug, search, minPrice, maxPrice, sortBy, loadAll])

  const loadMore = useCallback(async () => {
    if (!isSynced || loadAll || loadingMoreRef.current || page >= totalPages) return
    const nextPage = page + 1
    const reqId = reqIdRef.current
    loadingMoreRef.current = true
    setIsLoadingMore(true)

    try {
      const res = await fetchPccProductsPage(
        {
          page: nextPage,
          limit: pageSize,
          categorySlug,
          search,
          minPrice,
          maxPrice,
          sortBy,
        },
        subToParentRef.current
      )
      if (reqIdRef.current !== reqId) return
      setProducts((prev) => dedupeCatalogProducts([...prev, ...res.products]))
      setTotal(res.meta.total)
      setPage(res.meta.page)
      setTotalPages(res.meta.totalPages)
    } catch {
      // Allow retry on next scroll/click
    } finally {
      if (reqIdRef.current === reqId) {
        loadingMoreRef.current = false
        setIsLoadingMore(false)
      }
    }
  }, [isSynced, loadAll, page, totalPages, pageSize, categorySlug, search, minPrice, maxPrice, sortBy])

  return {
    products,
    categories,
    total,
    hasMore,
    isLoading,
    isLoadingMore,
    isSynced,
    loadMore,
  }
}
