import Link from "next/link";
import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";
import { UniverseCarousel } from "@/components/universe-carousel";
import { categoryUniverse } from "@/lib/catalog";
import { fetchCategories, fetchProducts } from "@/lib/products-server";
import { SITE } from "@/lib/site";

export const revalidate = 60;

export default async function HomePage() {
  const [products, categories] = await Promise.all([fetchProducts(), fetchCategories()]);
  const available = products.filter((p) => p.status !== "sold");
  const newest = [...available].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);
  const favorites = available.filter((p) => p.featured).slice(0, 4);
  const heroProduct = favorites[0] ?? newest[0];
  const heroImage = heroProduct?.images[0];
  const universeImage = (universe: string) =>
    products.find((p) => p.images[0] && categoryUniverse(p.category) === universe)?.images[0];
  const universes = [
    { slug: "bijoux", label: "Bijoux", text: "Colliers, boucles d'oreilles, bracelets, bagues" },
    { slug: "accessoires", label: "Accessoires", text: "Sacs, pochettes, chouchous" },
  ]
    .filter((universe) => products.some((product) => categoryUniverse(product.category) === universe.slug))
    .map((universe) => ({ ...universe, image: universeImage(universe.slug) }));

  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "JewelryStore",
          name: SITE.name,
          description: SITE.description,
          url: SITE.url,
          logo: `${SITE.url}/logo.jpeg`,
          ...(heroImage ? { image: heroImage } : {}),
          address: {
            "@type": "PostalAddress",
            addressLocality: SITE.city,
            postalCode: SITE.postalCode,
            addressRegion: SITE.region,
            addressCountry: SITE.country,
          },
          areaServed: ["Andrézieux-Bouthéon", "Saint-Étienne", "Loire"],
          sameAs: [SITE.instagramUrl],
        }}
      />

      {/* Hero */}
      <section className={`container-page grid items-center gap-10 py-14 sm:py-20 ${universes.length > 0 ? "lg:grid-cols-2 lg:gap-16" : ""}`}>
        <div className="animate-fade-up">
          <p className="eyebrow">Bijoux &amp; accessoires faits main</p>
          <h1 className="mt-5 text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
            Des pièces uniques, <span className="italic text-gold-deep">créées à la main</span> dans la Loire
          </h1>
          <p className="mt-6 max-w-md leading-relaxed text-stone">
            Chaque bijou, chaque pochette est imaginé et façonné à l&apos;atelier, à {SITE.city}. Des créations
            élégantes, pensées pour durer et pour vous ressembler. Nos bijoux sont en acier inoxydable.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href="/notre-selection" className="btn-primary">Découvrir notre sélection</Link>
          </div>
        </div>
        <UniverseCarousel universes={universes} />
      </section>

      {newest.length > 0 && (
        <section className="container-page py-14" aria-labelledby="nouveautes-title">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Fraîchement sorties de l&apos;atelier</p>
              <h2 id="nouveautes-title" className="mt-2 text-4xl">Nouveautés</h2>
            </div>
            <Link href="/notre-selection" className="text-sm tracking-widest uppercase underline-offset-8 hover:underline">
              Tout voir
            </Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {newest.map((p) => (
              <li key={p.id}><ProductCard product={p} categories={categories} /></li>
            ))}
          </ul>
        </section>
      )}

      {favorites.length > 0 && (
        <section className="bg-cream py-16" aria-labelledby="coups-de-coeur-title">
          <div className="container-page">
            <p className="eyebrow">Sélection</p>
            <h2 id="coups-de-coeur-title" className="mt-2 text-4xl">Coups de cœur</h2>
            <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
              {favorites.map((p) => (
                <li key={p.id}><ProductCard product={p} categories={categories} /></li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* About */}
      <section id="atelier" className="container-page scroll-mt-24 py-20" aria-labelledby="atelier-title">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow">L&apos;atelier</p>
          <h2 id="atelier-title" className="mt-3 text-4xl sm:text-5xl">
            Fait main, <span className="italic">avec le cœur</span>
          </h2>
          <p className="mt-6 leading-relaxed text-stone">
            L&apos;Atelier Kayam est né d&apos;une passion pour les belles matières et le travail minutieux. Depuis
            {" "}{SITE.city}, chaque création est pensée, assemblée et finie à la main, en petite série ou en
            pièce unique.
          </p>
          <p className="mt-4 leading-relaxed text-stone">
            Retrouvez les coulisses de l&apos;atelier et les nouvelles créations sur Instagram : @{SITE.instagramHandle}.
          </p>
        </div>
      </section>
    </>
  );
}
