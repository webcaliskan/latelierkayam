import type { Category, ProductCollection, ProductStatus } from "./types";

export const COLLECTION_LABELS: Record<ProductCollection, string> = {
  "nos-creations": "Nos créations",
  "notre-selection": "Notre sélection",
};

export type Universe = "bijoux" | "accessoires";

export const UNIVERSES: Record<Universe, string> = {
  bijoux: "Bijoux",
  accessoires: "Accessoires",
};

export const CATEGORIES: { slug: string; label: string; universe: Universe }[] = [
  { slug: "colliers", label: "Colliers", universe: "bijoux" },
  { slug: "boucles-d-oreilles", label: "Boucles d'oreilles", universe: "bijoux" },
  { slug: "bracelets", label: "Bracelets", universe: "bijoux" },
  { slug: "bagues", label: "Bagues", universe: "bijoux" },
  { slug: "sacs", label: "Sacs", universe: "accessoires" },
  { slug: "pochettes", label: "Pochettes", universe: "accessoires" },
  { slug: "chouchous", label: "Chouchous", universe: "accessoires" },
  { slug: "autres-accessoires", label: "Autres accessoires", universe: "accessoires" },
];

export function categoryLabel(id: string, categories: Category[] = []): string {
  return categories.find((category) => category.id === id)?.name ?? CATEGORIES.find((c) => c.slug === id)?.label ?? id;
}

export function categoryUniverse(slug: string): Universe | undefined {
  return CATEGORIES.find((c) => c.slug === slug)?.universe;
}

export const STATUS_LABELS: Record<ProductStatus, string> = {
  available: "Disponible",
  reserved: "Réservé",
  sold: "Vendu",
};

const priceFormatter = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "EUR" });

export function formatPrice(price: number): string {
  return priceFormatter.format(price);
}
