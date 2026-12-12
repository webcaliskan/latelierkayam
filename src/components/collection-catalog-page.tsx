import type { Metadata } from "next";
import { CatalogView } from "@/components/catalog-view";
import { fetchCategories, fetchProducts } from "@/lib/products-server";
import type { ProductCollection } from "@/lib/types";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export async function CollectionCatalogPage({
  collection,
  title,
  searchParams,
}: {
  collection: ProductCollection | "all";
  title: string;
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const category = typeof params.categorie === "string" ? params.categorie : "all";
  const [products, categories] = await Promise.all([fetchProducts(), fetchCategories()]);
  const initialFilter = categories.some((item) => item.id === category) ? category : "all";

  return (
    <div className="container-page py-12 sm:py-16">
      <header className="mb-10 max-w-2xl">
        <p className="eyebrow">Le catalogue</p>
        <h1 className="mt-3 text-5xl">{title}</h1>
        <p className="mt-4 leading-relaxed text-stone">
          Des pièces faites main, souvent uniques. Un coup de cœur ? Commandez en un clic par message privé sur Instagram.
        </p>
      </header>
      <CatalogView
        key={`${collection}:${initialFilter}`}
        initialProducts={products}
        initialCategories={categories}
        initialFilter={initialFilter}
        initialCollection={collection}
      />
    </div>
  );
}

export function collectionMetadata(title: string, canonical: string): Metadata {
  return {
    title,
    description: `${title} de bijoux et accessoires faits main dans la Loire. À commander par message sur Instagram.`,
    alternates: { canonical },
  };
}