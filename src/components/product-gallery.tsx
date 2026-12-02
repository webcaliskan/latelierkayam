"use client";

import Image from "next/image";
import { useState } from "react";

export function ProductGallery({ images, title }: { images: string[]; title: string }) {
  const [active, setActive] = useState(0);
  const current = Math.min(active, Math.max(images.length - 1, 0));

  if (images.length === 0) {
    return <div className="flex aspect-square items-center justify-center bg-cream font-serif text-2xl italic text-stone">Kayam</div>;
  }

  return (
    <div>
      <div className="relative aspect-square overflow-hidden bg-cream">
        <Image
          key={images[current]}
          src={images[current]}
          alt={`${title}, photo ${current + 1} sur ${images.length}`}
          fill
          priority
          sizes="(min-width: 1024px) 50vw, 100vw"
          className="animate-fade-in object-cover"
        />
      </div>
      {images.length > 1 && (
        <ul className="mt-3 grid grid-cols-5 gap-2">
          {images.map((src, index) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => setActive(index)}
                aria-label={`Voir la photo ${index + 1}`}
                aria-current={index === current}
                className={`relative block aspect-square w-full overflow-hidden bg-cream transition-opacity ${
                  index === current ? "ring-1 ring-ink" : "opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={src} alt="" fill sizes="120px" className="object-cover" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
