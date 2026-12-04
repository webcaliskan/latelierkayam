import type { Metadata } from "next";
import { CatalogView } from "@/components/catalog-view";
import { CATEGORIES, UNIVERSES } from "@/lib/catalog";
import { fetchProducts } from "@/lib/products-server";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Nos produits : bijoux et accessoires faits main",
  description:
    "Colliers, boucles d'oreilles, bracelets, bagues, sacs, pochettes et chouchous faits main dans la Loire. À commander par message sur Instagram.",
  alternates: { canonical: "/catalogue" },
};

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function CataloguePage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const universe = typeof params.univers === "string" ? params.univers : undefined;
  const category = typeof params.categorie === "string" ? params.categorie : undefined;

  let initialFilter = "all";
  if (category && CATEGORIES.some((c) => c.slug === category)) initialFilter = category;
  else if (universe && universe in UNIVERSES) initialFilter = `u:${universe}`;

  const products = await fetchProducts();

  return (
    <div className="container-page py-12 sm:py-16">
      <header className="mb-10 max-w-2xl">
        <p className="eyebrow">Le catalogue</p>
        <h1 className="mt-3 text-5xl">Nos produits</h1>
        <p className="mt-4 leading-relaxed text-stone">
          Des pièces faites main, souvent uniques. Un coup de cœur ? Commandez en un clic par message privé sur
          Instagram.
        </p>
      </header>
      <CatalogView key={initialFilter} initialProducts={products} initialFilter={initialFilter} />
    </div>
  );
}
