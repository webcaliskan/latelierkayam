import type { Metadata } from "next";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Conditions générales d'utilisation",
  description: `Conditions d'utilisation du site vitrine ${SITE.name}. Informations sur le catalogue, les commandes Instagram et la propriété intellectuelle.`,
  alternates: { canonical: "/conditions-generales" },
};

export default function ConditionsGeneralesPage() {
  return (
    <article className="container-page max-w-3xl py-12 sm:py-16 [&_h2]:mt-10 [&_h2]:text-2xl [&_p]:mt-3 [&_p]:leading-relaxed [&_p]:text-stone">
      <p className="eyebrow">Informations juridiques</p>
      <h1 className="mt-3 text-5xl">Conditions générales d&apos;utilisation</h1>
      <p>Dernière mise à jour : 2 décembre 2026.</p>

      <h2>Éditeur du site</h2>
      <p>
        Le site {SITE.url} est édité par {SITE.name}, [NOM ET PRÉNOM], [STATUT JURIDIQUE],
        immatriculée sous le numéro SIREN 104183447, domiciliée [ADRESSE PROFESSIONNELLE À COMPLÉTER],
        {" "}{SITE.postalCode} {SITE.city}. Contact : <a href={`mailto:${SITE.contactEmail}`} className="underline underline-offset-4">{SITE.contactEmail}</a>.
      </p>

      <h2>Objet et accès au site</h2>
      <p>
        Le site présente des bijoux et accessoires réalisés par {SITE.name}. Son accès est gratuit, hors coûts
        de connexion à Internet. L&apos;éditeur peut faire évoluer le catalogue ou suspendre temporairement le site
        pour maintenance.
      </p>

      <h2>Catalogue et commandes</h2>
      <p>
        Le site est une vitrine : il ne comporte ni panier ni paiement en ligne. Une demande de commande se fait
        par message privé sur Instagram. La disponibilité, le prix, les frais et modalités d&apos;envoi, le paiement
        et les délais sont confirmés avec la créatrice avant toute validation. Le contrat de vente et les
        informations précontractuelles applicables sont conclus et communiqués séparément lors de cet échange.
      </p>
      <p>
        Les photographies illustrent les créations. De légères différences de couleur peuvent dépendre de
        l&apos;éclairage ou de l&apos;écran utilisé. Les créations signalées comme uniques ne sont pas nécessairement
        reproductibles à l&apos;identique.
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        Sauf mention contraire, les textes, photographies, visuels, logos et éléments graphiques du site sont
        la propriété de {SITE.name}. Toute reproduction ou réutilisation sans autorisation écrite est interdite,
        sous réserve des exceptions prévues par la loi.
      </p>

      <h2>Responsabilité</h2>
      <p>
        L&apos;éditeur veille à l&apos;exactitude des informations mais ne peut garantir l&apos;absence d&apos;erreurs
        ponctuelles, d&apos;interruption ou d&apos;indisponibilité du réseau. Les liens vers des services tiers,
        notamment Instagram, sont soumis aux conditions et politiques de leurs éditeurs.
      </p>

      <h2>Données personnelles</h2>
      <p>
        Les traitements de données et votre choix relatif aux cookies sont décrits dans la{" "}
        <a href="/confidentialite" className="underline underline-offset-4">politique de confidentialité</a>.
      </p>

      <h2>Droit applicable</h2>
      <p>
        Les présentes conditions sont soumises au droit français. En cas de différend, les parties recherchent
        d&apos;abord une solution amiable, sans préjudice des règles impératives de compétence applicables aux
        consommateurs.
      </p>
    </article>
  );
}
