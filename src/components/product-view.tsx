"use client";

import Link from "next/link";
import { categoryLabel, COLLECTION_LABELS, formatPrice } from "@/lib/catalog";
import { useCategories, useProduct } from "@/lib/hooks";
import type { Category, Product } from "@/lib/types";
import { OrderButton } from "./order-button";
import { ProductGallery } from "./product-gallery";
import { StatusBadge } from "./status-badge";

export function ProductView({ initialProduct, initialCategories }: { initialProduct: Product; initialCategories: Category[] }) {
  const { product } = useProduct(initialProduct.id, initialProduct);
  const { categories } = useCategories(initialCategories);

  if (!product) {
    return (
      <div className="py-24 text-center">
        <p className="font-serif text-3xl">Cette création n&apos;est plus en ligne.</p>
        <Link href={initialProduct.collection === "nos-creations" ? "/nos-creations" : "/notre-selection"} className="btn-outline mt-8">Voir les autres produits</Link>
      </div>
    );
  }

  const details = [
    { label: "Matériaux", value: product.materials },
    { label: "Dimensions", value: product.dimensions },
    { label: "Référence", value: product.reference },
  ].filter((d) => d.value);

  return (
    <div className="grid gap-10 lg:grid-cols-2 lg:gap-16">
      <ProductGallery images={product.images} title={product.title} />

      <div className="animate-fade-up lg:pt-6">
        <p className="eyebrow">{categoryLabel(product.category, categories)}</p>
        <h1 className="mt-3 text-4xl sm:text-5xl">{product.title}</h1>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <p className="text-2xl font-normal">{formatPrice(product.price)}</p>
          <span className="border border-sand px-2.5 py-1 text-xs">{COLLECTION_LABELS[product.collection]}</span>
          {product.status !== "available" && <StatusBadge status={product.status} />}
          {product.unique && (
            <span className="border border-gold px-2.5 py-1 text-[0.7rem] tracking-widest text-gold-deep uppercase">
              Pièce unique
            </span>
          )}
        </div>

        {product.status === "reserved" && (
          <p className="mt-4 text-sm text-stone">
            Cette pièce est actuellement réservée. Écrivez-nous pour être prévenu(e) si elle se libère.
          </p>
        )}

        {product.description && (
          <p className="mt-8 whitespace-pre-line leading-relaxed text-ink/85">{product.description}</p>
        )}

        {details.length > 0 && (
          <dl className="mt-8 divide-y divide-sand border-y border-sand text-sm">
            {details.map((d) => (
              <div key={d.label} className="flex justify-between gap-6 py-3">
                <dt className="text-stone">{d.label}</dt>
                <dd className="text-right">{d.value}</dd>
              </div>
            ))}
          </dl>
        )}

        <div className="mt-10">
          <OrderButton product={product} />
        </div>

        <p className="mt-8 text-sm leading-relaxed text-stone">
          Remise en main propre possible à Andrézieux-Bouthéon et alentours, ou envoi postal.{" "}
          <Link href="/infos" className="underline underline-offset-4 hover:text-gold-deep">Infos pratiques</Link>
        </p>
      </div>
    </div>
  );
}
