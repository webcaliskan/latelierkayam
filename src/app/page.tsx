import Image from "next/image";
import Link from "next/link";
import { InstagramIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { ProductCard } from "@/components/product-card";
import { categoryUniverse } from "@/lib/catalog";
import { fetchProducts } from "@/lib/products-server";
import { SITE } from "@/lib/site";

export const revalidate = 60;

export default async function HomePage() {
  const products = await fetchProducts();
  const available = products.filter((p) => p.status !== "sold");
  const newest = [...available].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);
  const favorites = available.filter((p) => p.featured).slice(0, 4);
  const heroImage = (favorites[0] ?? newest[0])?.images[0];
  const universeImage = (universe: string) =>
    products.find((p) => p.images[0] && categoryUniverse(p.category) === universe)?.images[0];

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
      <section className="container-page grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-2 lg:gap-16">
        <div className="animate-fade-up">
          <p className="eyebrow">Bijoux &amp; accessoires faits main</p>
          <h1 className="mt-5 text-5xl leading-[1.05] sm:text-6xl lg:text-7xl">
            Des pièces uniques, <span className="italic text-gold-deep">créées à la main</span> dans la Loire
          </h1>
          <p className="mt-6 max-w-md leading-relaxed text-stone">
            Chaque bijou, chaque pochette est imaginé et façonné à l&apos;atelier, à {SITE.city}. Des créations
            élégantes, pensées pour durer et pour vous ressembler.
          </p>
          <div className="mt-9 flex flex-wrap gap-4">
            <Link href="/catalogue" className="btn-primary">Découvrir les créations</Link>
            <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="btn-outline">
              <InstagramIcon /> Suivre sur Instagram
            </a>
          </div>
        </div>
        <div className="animate-fade-in relative aspect-[4/5] overflow-hidden bg-cream">
          {heroImage ? (
            <Image src={heroImage} alt="Création de L'Atelier Kayam" fill priority sizes="(min-width: 1024px) 50vw, 100vw" className="object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center">
              <span className="font-serif text-6xl italic text-gold">Kayam</span>
            </div>
          )}
          <div className="pointer-events-none absolute inset-4 border border-ivory/70" aria-hidden="true" />
        </div>
      </section>

      {/* Universes */}
      <section className="container-page py-10" aria-labelledby="univers-title">
        <h2 id="univers-title" className="sr-only">Nos univers</h2>
        <div className="grid gap-4 sm:grid-cols-2">
          {[
            { slug: "bijoux", label: "Bijoux", text: "Colliers, boucles d'oreilles, bracelets, bagues" },
            { slug: "accessoires", label: "Accessoires", text: "Sacs, pochettes, chouchous" },
          ].map((u) => {
            const img = universeImage(u.slug);
            return (
              <Link key={u.slug} href={`/catalogue?univers=${u.slug}`} className="group relative block aspect-[3/2] overflow-hidden bg-cream">
                {img && (
                  <Image src={img} alt="" fill sizes="(min-width: 640px) 50vw, 100vw" className="object-cover transition-transform duration-700 group-hover:scale-105" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-ink/60 via-ink/10 to-transparent" />
                <div className="absolute bottom-0 p-6 text-ivory">
                  <p className="font-serif text-4xl">{u.label}</p>
                  <p className="mt-1 text-sm text-ivory/85">{u.text}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {newest.length > 0 && (
        <section className="container-page py-14" aria-labelledby="nouveautes-title">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="eyebrow">Fraîchement sorties de l&apos;atelier</p>
              <h2 id="nouveautes-title" className="mt-2 text-4xl">Nouveautés</h2>
            </div>
            <Link href="/catalogue" className="text-sm tracking-widest uppercase underline-offset-8 hover:underline">
              Tout voir
            </Link>
          </div>
          <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-6">
            {newest.map((p) => (
              <li key={p.id}><ProductCard product={p} /></li>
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
                <li key={p.id}><ProductCard product={p} /></li>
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
            Une question, une envie de personnalisation ? Écrivez-moi directement sur Instagram, je vous réponds
            avec plaisir.
          </p>
          <a href={SITE.instagramUrl} target="_blank" rel="noopener noreferrer" className="btn-primary mt-9">
            <InstagramIcon /> @{SITE.instagramHandle}
          </a>
        </div>
      </section>
    </>
  );
}
