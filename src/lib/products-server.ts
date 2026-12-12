import { isValidProductId, toProduct, toProducts } from "./products";
import { toCategories } from "./categories";
import { DB_ROOT } from "./site";
import type { Category, Product } from "./types";

// Server-side reads go through the RTDB REST API (public read) so pages can be cached and indexed.
const DB_URL = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL;
const REVALIDATE_SECONDS = 60;

export async function fetchProducts(): Promise<Product[]> {
  if (!DB_URL) return [];
  try {
    const res = await fetch(`${DB_URL}/${DB_ROOT}/products.json`, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) return [];
    return toProducts(await res.json());
  } catch {
    return [];
  }
}

export async function fetchCategories(): Promise<Category[]> {
  if (!DB_URL) return [];
  try {
    const res = await fetch(`${DB_URL}/${DB_ROOT}/categories.json`, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) return [];
    return toCategories(await res.json());
  } catch {
    return [];
  }
}

export async function fetchProduct(id: string): Promise<Product | null> {
  if (!DB_URL || !isValidProductId(id)) return null;
  try {
    const res = await fetch(`${DB_URL}/${DB_ROOT}/products/${id}.json`, { next: { revalidate: REVALIDATE_SECONDS } });
    if (!res.ok) return null;
    return toProduct(id, await res.json());
  } catch {
    return null;
  }
}
