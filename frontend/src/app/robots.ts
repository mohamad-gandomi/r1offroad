import type { MetadataRoute } from "next"

const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || "https://r1offroad.ir").replace(/\/$/, "")

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        disallow: ["/account/", "/auth/", "/cart", "/checkout/"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  }
}
