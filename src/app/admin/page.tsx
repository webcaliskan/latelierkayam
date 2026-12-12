"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { deleteProduct, reorderProducts, updateProduct } from "@/lib/admin";
import { STATUS_LABELS, categoryLabel, formatPrice } from "@/lib/catalog";
import { useCategories, useProducts } from "@/lib/hooks";
import type { Product, ProductStatus } from "@/lib/types";

export default function AdminDashboard() {
  const { products, loading } = useProducts();
  const { categories } = useCategories();
  const [items, setItems] = useState<Product[]>(products);
  const [error, setError] = useState<string | null>(null);
  const dragIndex = useRef<number | null>(null);

  useEffect(() => setItems(products), [products]);

  const run = async (action: () => Promise<unknown>) => {
    setError(null);
    try {
      await action();
    } catch {
      setError("L'opération a échoué. Vérifiez votre connexion et vos droits.");
    }
  };

  const move = (from: number, to: number) => {
    if (from === to || to < 0 || to >= items.length) return;
    const next = [...items];
    const [moved] = next.splice(from, 1);
    next.splice(to, 0, moved);
    setItems(next);
    void run(() => reorderProducts(next.map((p) => p.id)));
  };

  const onDelete = (product: Product) => {
    if (!window.confirm(`Supprimer définitivement « ${product.title} » ?`)) return;
    void run(() => deleteProduct(product.id, product.images));
  };

  return (
    <div>
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-4xl">Mes créations</h1>
          <p className="mt-1 text-sm text-stone">
            {items.length} produit{items.length > 1 ? "s" : ""}. Glissez-déposez les lignes pour changer l&apos;ordre d&apos;affichage.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link href="/admin/categories" className="btn-outline">Gérer les catégories</Link>
          <Link href="/admin/produits/nouveau" className="btn-primary">+ Ajouter une création</Link>
        </div>
      </div>

      {error && <p role="alert" className="mt-6 bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      {loading ? (
        <p className="py-16 text-center text-stone">Chargement…</p>
      ) : items.length === 0 ? (
        <p className="py-16 text-center font-serif text-2xl italic text-stone">Aucune création pour le moment.</p>
      ) : (
        <ul className="mt-8 divide-y divide-sand border-y border-sand">
          {items.map((p, index) => (
            <li
              key={p.id}
              draggable
              onDragStart={() => (dragIndex.current = index)}
              onDragOver={(e) => e.preventDefault()}
              onDrop={() => {
                if (dragIndex.current !== null) move(dragIndex.current, index);
                dragIndex.current = null;
              }}
              className="flex flex-wrap items-center gap-4 bg-ivory py-4 sm:flex-nowrap"
            >
              <span className="cursor-grab select-none text-stone" aria-hidden="true">⋮⋮</span>
              <div className="relative h-16 w-16 shrink-0 overflow-hidden bg-cream">
                {p.images[0] && <Image src={p.images[0]} alt="" fill sizes="64px" className="object-cover" />}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-serif text-lg">{p.title}</p>
                <p className="text-xs text-stone">
                  {p.reference} · {categoryLabel(p.category, categories)} · {formatPrice(p.price)}
                </p>
              </div>

              <label className="sr-only" htmlFor={`status-${p.id}`}>Statut de {p.title}</label>
              <select
                id={`status-${p.id}`}
                value={p.status}
                onChange={(e) => void run(() => updateProduct(p.id, { status: e.target.value as ProductStatus }))}
                className="input w-auto py-1.5 text-sm"
              >
                {(Object.keys(STATUS_LABELS) as ProductStatus[]).map((s) => (
                  <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                ))}
              </select>

              <label className="flex items-center gap-1.5 text-sm">
                <input
                  type="checkbox"
                  checked={p.featured}
                  onChange={(e) => void run(() => updateProduct(p.id, { featured: e.target.checked }))}
                  className="h-4 w-4 accent-ink"
                />
                Coup de cœur
              </label>

              <div className="flex items-center gap-1">
                <button type="button" onClick={() => move(index, index - 1)} disabled={index === 0} className="px-2 py-1 disabled:opacity-30" aria-label={`Monter ${p.title}`}>↑</button>
                <button type="button" onClick={() => move(index, index + 1)} disabled={index === items.length - 1} className="px-2 py-1 disabled:opacity-30" aria-label={`Descendre ${p.title}`}>↓</button>
              </div>

              <div className="flex items-center gap-3 text-sm">
                <Link href={`/admin/produits/${p.id}`} className="underline underline-offset-4 hover:text-gold-deep">Modifier</Link>
                <button type="button" onClick={() => onDelete(p)} className="text-red-700 underline underline-offset-4">Supprimer</button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
