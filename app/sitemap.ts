import type { MetadataRoute } from "next";
import { SLUG_TEMA } from "@/lib/tema/registry";

// Undangan pengantin tidak dimasukkan karena bersifat pribadi; hanya halaman pemasaran dan demo tema.
export default function sitemap(): MetadataRoute.Sitemap {
  const asal = process.env.APP_URL ?? "http://localhost:3000";
  return [
    { url: `${asal}/`, changeFrequency: "weekly", priority: 1 },
    { url: `${asal}/tema`, changeFrequency: "weekly", priority: 0.9 },
    ...SLUG_TEMA.map((slug) => ({ url: `${asal}/tema/${slug}`, changeFrequency: "monthly" as const, priority: 0.8 })),
    { url: `${asal}/daftar`, changeFrequency: "yearly", priority: 0.5 },
    { url: `${asal}/masuk`, changeFrequency: "yearly", priority: 0.3 },
  ];
}
