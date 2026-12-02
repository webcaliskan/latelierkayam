import type { Metadata } from "next";
import { ConsentReset } from "@/components/consent-banner";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Politique de confidentialité",
  alternates: { canonical: "/confidentialite" },
};

export default function ConfidentialitePage() {
  return (
    <article className="container-page max-w-3xl py-12 sm:py-16 [&_h2]:mt-10 [&_h2]:text-2xl [&_li]:leading-relaxed [&_li]:text-stone [&_p]:mt-3 [&_p]:leading-relaxed [&_p]:text-stone [&_ul]:mt-3 [&_ul]:list-disc [&_ul]:space-y-1 [&_ul]:pl-5">
      <h1 className="text-5xl">Politique de confidentialité</h1>

      <h2>Responsable du traitement</h2>
      <p>{SITE.name}, [NOM PRÉNOM], {SITE.city}. Contact : @{SITE.instagramHandle} sur Instagram ou [ADRESSE E-MAIL].</p>

      <h2>Données collectées</h2>
      <p>Le site ne propose ni compte client, ni formulaire, ni paiement. Les seules données traitées sont :</p>
      <ul>
        <li>
          <strong>Mesure d&apos;audience</strong> (Google Analytics for Firebase), uniquement si vous l&apos;acceptez :
          pages consultées, clics sur les boutons de commande, type d&apos;appareil, données de navigation
          pseudonymisées. Conservation : 14 mois maximum.
        </li>
        <li>
          <strong>Échanges sur Instagram</strong> : quand vous commandez, la conversation se déroule sur Instagram,
          dont la politique de confidentialité s&apos;applique (Meta Platforms Ireland Ltd).
        </li>
      </ul>

      <h2>Cookies</h2>
      <p>
        Un choix est mémorisé dans votre navigateur (stockage local) pour ne plus vous redemander votre
        consentement. Les cookies de mesure d&apos;audience ne sont déposés qu&apos;après acceptation.
      </p>
      <div className="mt-5">
        <ConsentReset />
      </div>

      <h2>Vos droits</h2>
      <p>
        Vous disposez d&apos;un droit d&apos;accès, de rectification, d&apos;effacement et d&apos;opposition. Pour
        les exercer, contactez-nous. Vous pouvez aussi saisir la CNIL (www.cnil.fr).
      </p>
    </article>
  );
}
