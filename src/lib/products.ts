import type { Product, ProductStatus } from "./types";

const STATUSES: ProductStatus[] = ["available", "reserved", "sold"];

const str = (v: unknown) => (typeof v === "string" ? v : "");
const num = (v: unknown) => (typeof v === "number" && Number.isFinite(v) ? v : 0);

export function isValidProductId(id: string): boolean {
  return /^[A-Za-z0-9_-]{1,64}$/.test(id);
}

export function toProduct(id: string, raw: unknown): Product | null {
  if (!raw || typeof raw !== "object") return null;
  const r = raw as Record<string, unknown>;
  // RTDB may return arrays as objects keyed by index.
  const rawImages = Array.isArray(r.images)
    ? r.images
    : r.images && typeof r.images === "object"
      ? Object.values(r.images)
      : [];

  return {
    id,
    reference: str(r.reference),
    title: str(r.title),
    description: str(r.description),
    price: num(r.price),
    category: str(r.category),
    materials: str(r.materials),
    dimensions: str(r.dimensions),
    images: rawImages.filter((x): x is string => typeof x === "string"),
    status: STATUSES.includes(r.status as ProductStatus) ? (r.status as ProductStatus) : "available",
    collection: r.collection === "nos-creations" ? "nos-creations" : "notre-selection",
    featured: r.featured === true,
    unique: r.unique === true,
    order: num(r.order),
    createdAt: num(r.createdAt),
    updatedAt: num(r.updatedAt),
  };
}

export function toProducts(raw: unknown): Product[] {
  if (!raw || typeof raw !== "object") return [];
  return Object.entries(raw as Record<string, unknown>)
    .map(([id, value]) => toProduct(id, value))
    .filter((p): p is Product => p !== null)
    .sort((a, b) => a.order - b.order);
}
