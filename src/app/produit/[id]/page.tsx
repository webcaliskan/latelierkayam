import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { JsonLd } from "@/components/json-ld";
import { ProductView } from "@/components/product-view";
import { categoryLabel } from "@/lib/catalog";
import { fetchCategories, fetchProduct } from "@/lib/products-server";
import { SITE } from "@/lib/site";
import type { ProductStatus } from "@/lib/types";

export const revalidate = 60;

type Params = Promise<{ id: string }>;

const AVAILABILITY: Record<ProductStatus, string> = {
  available: "https://schema.org/InStock",
  reserved: "https://schema.org/LimitedAvailability",
  sold: "https://schema.org/SoldOut",
};

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { id } = await params;
  const [product, categories] = await Promise.all([fetchProduct(id), fetchCategories()]);
  if (!product) return { title: "Création introuvable", robots: { index: false } };

  const description =
    product.description.slice(0, 155) ||
    `${categoryLabel(product.category, categories)} fait main par L'Atelier Kayam, dans la Loire.`;

  return {
    title: product.title,
    description,
    alternates: { canonical: `/produit/${product.id}` },
    openGraph: {
      type: "website",
      title: `${product.title} | ${SITE.name}`,
      description,
      url: `/produit/${product.id}`,
      images: product.images.slice(0, 1).map((url) => ({ url, alt: product.title })),
    },
  };
}

export default async function ProductPage({ params }: { params: Params }) {
  const { id } = await params;
  const [product, categories] = await Promise.all([fetchProduct(id), fetchCategories()]);
  if (!product) notFound();

  const url = `${SITE.url}/produit/${product.id}`;

  return (
    <div className="container-page py-10 sm:py-14">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "Product",
          name: product.title,
          description: product.description || undefined,
          image: product.images,
          sku: product.reference,
          category: categoryLabel(product.category, categories),
          material: product.materials || undefined,
          brand: { "@type": "Brand", name: SITE.name },
          offers: {
            "@type": "Offer",
            url,
            price: product.price.toFixed(2),
            priceCurrency: "EUR",
            availability: AVAILABILITY[product.status],
            itemCondition: "https://schema.org/NewCondition",
            seller: { "@type": "Organization", name: SITE.name },
          },
        }}
      />
      <nav aria-label="Fil d'Ariane" className="mb-8 text-sm text-stone">
        <Link href="/" className="hover:text-ink">Accueil</Link>
        <span className="mx-2" aria-hidden="true">/</span>
        <Link href={product.collection === "nos-creations" ? "/nos-creations" : "/notre-selection"} className="hover:text-ink">
          {product.collection === "nos-creations" ? "Nos créations" : "Notre sélection"}
        </Link>
        <span className="mx-2" aria-hidden="true">/</span>
        <span aria-current="page" className="text-ink">{product.title}</span>
      </nav>
      <ProductView initialProduct={product} initialCategories={categories} />
    </div>
  );
}
