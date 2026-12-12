import Image from "next/image";
import Link from "next/link";
import { categoryLabel, COLLECTION_LABELS, formatPrice } from "@/lib/catalog";
import type { Category, Product } from "@/lib/types";
import { StatusBadge } from "./status-badge";

export function ProductCard({ product, categories = [], priority = false }: { product: Product; categories?: Category[]; priority?: boolean }) {
  const cover = product.images[0];

  return (
    <Link href={`/produit/${product.id}`} className="group block">
      <div className="relative aspect-[4/5] overflow-hidden bg-cream">
        {cover ? (
          <Image
            src={cover}
            alt={`${product.title}, ${categoryLabel(product.category, categories).toLowerCase()} faits main par L'Atelier Kayam`}
            fill
            sizes="(min-width: 1024px) 25vw, (min-width: 640px) 33vw, 50vw"
            priority={priority}
            className={`object-cover transition-transform duration-700 ease-out group-hover:scale-105 ${
              product.status === "sold" ? "opacity-60 grayscale-[40%]" : ""
            }`}
          />
        ) : (
          <div className="flex h-full items-center justify-center font-serif text-xl italic text-stone">Kayam</div>
        )}
        <div className="absolute left-3 top-3 flex flex-wrap gap-2">
          <span className="bg-ivory/90 px-2.5 py-1 text-[0.7rem]">{COLLECTION_LABELS[product.collection]}</span>
          {product.status !== "available" && <StatusBadge status={product.status} />}
          {product.unique && product.status === "available" && (
            <span className="bg-ivory/90 px-2.5 py-1 text-[0.7rem] tracking-widest uppercase">Pièce unique</span>
          )}
        </div>
      </div>
      <div className="mt-3 flex items-baseline justify-between gap-3">
        <h3 className="font-serif text-lg leading-snug transition-colors group-hover:text-gold-deep">
          {product.title}
        </h3>
        <p className="shrink-0 text-sm">{formatPrice(product.price)}</p>
      </div>
    </Link>
  );
}
