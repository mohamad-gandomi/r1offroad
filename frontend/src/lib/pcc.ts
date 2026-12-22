export const PCC_API = process.env.NEXT_PUBLIC_PCC_API_URL || "http://localhost:4000/api/v1"

export interface PccPageMeta {
  total: number
  page: number
  limit: number
  totalPages: number
}

export async function pccRequestWithMeta<T>(
  path: string,
  init: RequestInit = {},
  token?: string
): Promise<{ data: T; meta?: PccPageMeta }> {
  const response = await fetch(`${PCC_API}${path}`, {
    ...init,
    cache: init.cache ?? "no-store",
    headers: {
      ...(init.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...init.headers,
    },
  })
  const json = await response.json().catch(() => null)
  if (!response.ok || !json?.success) {
    const detail = json?.message || json?.error?.message || `PCC HTTP ${response.status}`
    throw new Error(Array.isArray(detail) ? detail.join("، ") : String(detail))
  }
  return {
    data: json.data as T,
    meta: json.meta as PccPageMeta | undefined,
  }
}

export async function pccRequest<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  const result = await pccRequestWithMeta<T>(path, init, token)
  return result.data
}

export const latinDigits = (value: string) =>
  value.replace(/[۰-۹٠-٩]/g, (digit) => {
    const code = digit.charCodeAt(0)
    return String(code >= 0x6f0 ? code - 0x6f0 : code - 0x660)
  })

export function jalaliToISODate(value: string): string {
  const [year, month, day] = latinDigits(value).split("/").map(Number)
  if (!year || !month || !day) throw new Error("تاریخ تولد کامل نیست")
  const formatter = new Intl.DateTimeFormat("en-US-u-ca-persian", {
    timeZone: "UTC",
    year: "numeric",
    month: "numeric",
    day: "numeric",
  })
  const start = Date.UTC(year + 621, 2, 19)
  for (let offset = 0; offset < 370; offset++) {
    const date = new Date(start + offset * 86400000)
    const parts = Object.fromEntries(
      formatter.formatToParts(date).map((item) => [item.type, Number(item.value)])
    )
    if (parts.year === year && parts.month === month && parts.day === day) {
      return date.toISOString().slice(0, 10)
    }
  }
  throw new Error("تاریخ تولد شمسی معتبر نیست")
}
