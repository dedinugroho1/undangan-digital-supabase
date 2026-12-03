import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const asal = process.env.APP_URL ?? "http://localhost:3000";
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dashboard", "/admin", "/api/"] },
    sitemap: `${asal}/sitemap.xml`,
  };
}
