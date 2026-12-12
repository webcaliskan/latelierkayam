import type { MetadataRoute } from "next";
import { fetchProducts } from "@/lib/products-server";
import { SITE } from "@/lib/site";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const products = await fetchProducts();
  const staticPages = ["", "/nos-creations", "/notre-selection", "/infos", "/conditions-generales", "/mentions-legales", "/confidentialite"].map((path) => ({
    url: `${SITE.url}${path}`,
    changeFrequency: "weekly" as const,
    priority: path === "" ? 1 : path === "/nos-creations" || path === "/notre-selection" ? 0.9 : 0.4,
  }));

  return [
    ...staticPages,
    ...products.map((p) => ({
      url: `${SITE.url}/produit/${p.id}`,
      lastModified: p.updatedAt ? new Date(p.updatedAt) : undefined,
      changeFrequency: "weekly" as const,
      priority: p.status === "sold" ? 0.3 : 0.7,
      images: p.images.slice(0, 1),
    })),
  ];
}
