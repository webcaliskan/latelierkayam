"use client";

import { useMemo, useState } from "react";
import { categoryUniverse, CATEGORIES, COLLECTION_LABELS, UNIVERSES, type Universe } from "@/lib/catalog";
import { useCategories, useProducts } from "@/lib/hooks";
import type { Category, Product, ProductCollection } from "@/lib/types";
import { ProductCard } from "./product-card";

type Sort = "selection" | "new" | "price-asc" | "price-desc";

const SORTS: { value: Sort; label: string }[] = [
  { value: "selection", label: "Sélection" },
  { value: "new", label: "Nouveautés" },
  { value: "price-asc", label: "Prix croissant" },
  { value: "price-desc", label: "Prix décroissant" },
];

export function CatalogView({
  initialProducts,
  initialCategories,
  initialFilter,
  initialCollection,
}: {
  initialProducts: Product[];
  initialCategories: Category[];
  initialFilter: string;
  initialCollection: ProductCollection | "all";
}) {
  const { products } = useProducts(initialProducts);
  const { categories } = useCategories(initialCategories);
  const [filter, setFilter] = useState(initialFilter);
  const [collectionFilter, setCollectionFilter] = useState(initialCollection);
  const [onlyAvailable, setOnlyAvailable] = useState(false);
  const [sort, setSort] = useState<Sort>("selection");

  const visible = useMemo(() => {
    const filtered = products.filter((p) => {
      if (collectionFilter !== "all" && p.collection !== collectionFilter) return false;
      if (onlyAvailable && p.status !== "available") return false;
      if (filter.startsWith("u:")) return categoryUniverse(p.category) === filter.slice(2);
      return filter === "all" || p.category === filter;
    });
    const sorted = [...filtered];
    if (sort === "new") sorted.sort((a, b) => b.createdAt - a.createdAt);
    if (sort === "price-asc") sorted.sort((a, b) => a.price - b.price);
    if (sort === "price-desc") sorted.sort((a, b) => b.price - a.price);
    return sorted;
  }, [products, filter, collectionFilter, onlyAvailable, sort]);

  const collectionChips: { value: ProductCollection | "all"; label: string }[] = [
    { value: "all", label: "Toutes" },
    { value: "notre-selection", label: COLLECTION_LABELS["notre-selection"] },
    { value: "nos-creations", label: COLLECTION_LABELS["nos-creations"] },
  ];

  const categoryOptions = categories.length > 0
    ? categories.map((category) => ({ value: category.id, label: category.name }))
    : CATEGORIES.map((category) => ({ value: category.slug, label: category.label }));

  const chips: { value: string; label: string }[] = [
    { value: "all", label: "Tout" },
    ...(Object.keys(UNIVERSES) as Universe[]).map((universe) => ({ value: `u:${universe}`, label: UNIVERSES[universe] })),
    ...categoryOptions,
  ];

  return (
    <div>
      <div className="flex flex-col gap-6 border-y border-sand py-5 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 flex-col gap-3">
          <div role="group" aria-label="Filtrer par collection" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
            {collectionChips.map((chip) => (
              <button
                key={chip.value}
                type="button"
                aria-pressed={collectionFilter === chip.value}
                onClick={() => setCollectionFilter(chip.value)}
                className={`shrink-0 border px-4 py-1.5 text-sm transition-colors ${
                  collectionFilter === chip.value ? "border-ink bg-ink text-ivory" : "border-sand hover:border-ink"
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
          <div role="group" aria-label="Filtrer par univers ou catégorie" className="-mx-5 flex gap-2 overflow-x-auto px-5 pb-1 lg:mx-0 lg:flex-wrap lg:px-0">
            {chips.map((chip) => (
              <button
                key={chip.value}
                type="button"
                aria-pressed={filter === chip.value}
                onClick={() => setFilter(chip.value)}
                className={`shrink-0 border px-4 py-1.5 text-sm transition-colors ${
                  filter === chip.value ? "border-ink bg-ink text-ivory" : "border-sand hover:border-ink"
                }`}
              >
                {chip.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-5">
          <label className="flex cursor-pointer items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={onlyAvailable}
              onChange={(e) => setOnlyAvailable(e.target.checked)}
              className="h-4 w-4 accent-ink"
            />
            Disponibles uniquement
          </label>
          <label className="flex items-center gap-2 text-sm">
            <span className="text-stone">Trier</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="input w-auto py-1.5">
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      <p className="mt-6 text-sm text-stone" aria-live="polite">
        {visible.length} création{visible.length > 1 ? "s" : ""}
      </p>

      {visible.length > 0 ? (
        <ul className="mt-6 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-6">
          {visible.map((product, index) => (
            <li key={product.id} className="animate-fade-up" style={{ animationDelay: `${Math.min(index, 8) * 50}ms` }}>
              <ProductCard product={product} categories={categories} priority={index < 4} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-16 text-center font-serif text-2xl italic text-stone">
          Aucune création ne correspond à ces critères pour le moment.
        </p>
      )}
    </div>
  );
}
