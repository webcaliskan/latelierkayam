import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Mentions légales",
  alternates: { canonical: "/mentions-legales" },
};

export default function MentionsLegalesPage() {
  return (
    <article className="container-page max-w-3xl py-12 sm:py-16 [&_h2]:mt-10 [&_h2]:text-2xl [&_p]:mt-3 [&_p]:leading-relaxed [&_p]:text-stone">
      <h1 className="text-5xl">Mentions légales</h1>

      <h2>Éditeur du site</h2>
      <p>
        {SITE.name}, entreprise individuelle de [NOM PRÉNOM]
        <br />
        SIREN : 104183447
        <br />
        Adresse : [À COMPLÉTER], {SITE.postalCode} {SITE.city}
        <br />
        Contact : par message privé Instagram @{SITE.instagramHandle} ou <a href={`mailto:${SITE.contactEmail}`} className="underline underline-offset-4">{SITE.contactEmail}</a>
      </p>

      <h2>Directrice de la publication</h2>
      <p>[NOM PRÉNOM]</p>

      <h2>Hébergement</h2>
      <p>
        [NOM DE L&apos;HÉBERGEUR, ex. Vercel Inc., 440 N Barranca Ave #4133, Covina, CA 91723, États-Unis]
        <br />
        Données et images : Google Firebase (Google Ireland Ltd, Gordon House, Barrow Street, Dublin 4, Irlande).
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        Les créations, photographies et textes présentés sur ce site sont la propriété de {SITE.name}. Toute
        reproduction sans autorisation est interdite.
      </p>

      <h2>Vente</h2>
      <p>
        Ce site est une vitrine : aucune vente ni aucun paiement n&apos;y est réalisé. Les commandes sont conclues
        par message privé sur Instagram.
      </p>
    </article>
  );
}
