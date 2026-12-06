import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/seo";

// Search engines index the live site only; preview deployments are kept out entirely.
export default function robots(): MetadataRoute.Robots {
  if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
    return { rules: { userAgent: "*", disallow: "/" } };
  }
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api/", "/cart", "/checkout", "/newsletter/"],
    },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
