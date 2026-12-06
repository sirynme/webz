import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || "https://dwtor.cloud";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/products/dark-web-api", "/pricing", "/docs", "/contact"],
        disallow: ["/admin", "/dashboard", "/api/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
