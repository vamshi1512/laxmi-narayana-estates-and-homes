import type { MetadataRoute } from "next";
import { properties } from "@/lib/store";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  return [
    ...[
      "",
      "/properties",
      "/services",
      "/sell",
      "/rent",
      "/list-property",
      "/about",
      "/contact",
      "/privacy",
      "/terms",
    ].map((p) => ({ url: base + p })),
    ...(await properties()).map((p) => ({
      url: base + "/properties/" + p.slug,
      lastModified: p.updatedAt,
    })),
  ];
}
