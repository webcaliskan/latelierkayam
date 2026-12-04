"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

type UniverseSlide = {
  slug: string;
  label: string;
  text: string;
  image?: string;
};

export function UniverseCarousel({ universes }: { universes: UniverseSlide[] }) {
  const [active, setActive] = useState(0);
  if (universes.length === 0) return null;

  const current = Math.min(active, universes.length - 1);
  const universe = universes[current];

  return (
    <div className="animate-fade-in relative aspect-[4/5] overflow-hidden bg-ink" role="region" aria-roledescription="carrousel" aria-label="Nos univers">
      <Link
        href={`/catalogue?univers=${universe.slug}`}
        className="group absolute inset-0 block overflow-hidden"
        aria-label={`Découvrir ${universe.label}`}
      >
        {universe.image && (
          <Image
            key={universe.image}
            src={universe.image}
            alt=""
            fill
            priority
            sizes="(min-width: 1024px) 50vw, 100vw"
            className="animate-fade-in object-cover transition-transform duration-700 group-hover:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 p-6 pb-20 text-ivory sm:p-8 sm:pb-20">
          <p className="font-serif text-4xl">{universe.label}</p>
          <p className="mt-1 text-sm text-ivory/85">{universe.text}</p>
        </div>
      </Link>
      {universes.length > 1 && (
        <div className="absolute bottom-5 right-6 flex items-center gap-3 text-ivory sm:right-8">
          <button type="button" onClick={() => setActive((current + universes.length - 1) % universes.length)} aria-label="Catégorie précédente" className="flex h-10 w-10 items-center justify-center border border-ivory/70 bg-ink/50 text-2xl hover:bg-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-ivory">
            ‹
          </button>
          <span className="text-sm" aria-live="polite">{current + 1} / {universes.length}</span>
          <button type="button" onClick={() => setActive((current + 1) % universes.length)} aria-label="Catégorie suivante" className="flex h-10 w-10 items-center justify-center border border-ivory/70 bg-ink/50 text-2xl hover:bg-ink focus-visible:outline focus-visible:outline-2 focus-visible:outline-ivory">
            ›
          </button>
        </div>
      )}
    </div>
  );
}