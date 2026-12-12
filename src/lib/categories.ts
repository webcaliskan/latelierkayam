import type { Category } from "./types";

export function normalizeCategoryName(name: string): string {
  return name.trim().replace(/\s+/g, " ").toLocaleLowerCase("fr-FR");
}

export function categorySlug(name: string): string {
  return name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function toCategories(raw: unknown): Category[] {
  if (!raw || typeof raw !== "object") return [];
  return Object.entries(raw as Record<string, unknown>)
    .flatMap(([id, value]) => {
      if (!value || typeof value !== "object") return [];
      const record = value as Record<string, unknown>;
      if (typeof record.name !== "string" || typeof record.slug !== "string") return [];
      return [{ id, name: record.name, slug: record.slug }];
    })
    .sort((a, b) => a.name.localeCompare(b.name, "fr"));
}