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
      <h1 className="text-5xl">Confidentialité &amp; cookies</h1>

      <h2>Responsable du traitement</h2>
      <p>
        {SITE.name}, [NOM ET PRÉNOM DE LA RESPONSABLE], {SITE.city}. Contact : @{SITE.instagramHandle} sur Instagram
        ou <a href={`mailto:${SITE.contactEmail}`} className="underline underline-offset-4">{SITE.contactEmail}</a>.
      </p>

      <h2>Données et finalités</h2>
      <p>Le site ne propose ni compte client, ni formulaire de contact, ni paiement en ligne.</p>
      <ul>
        <li>
          <strong>Mesure d&apos;audience</strong> (Google Analytics for Firebase) : pages consultées et clics sur les
          commandes Instagram, uniquement après votre consentement. Les événements servent à mesurer la fréquentation
          et l&apos;intérêt pour les créations.
        </li>
        <li>
          <strong>Images des produits</strong> : hébergées par Cloudflare R2 pour afficher le catalogue.
        </li>
        <li>
          <strong>Commandes et demandes</strong> : les échanges se déroulent dans Instagram Direct. Meta Platforms
          Ireland Ltd traite alors les données selon sa propre politique de confidentialité.
        </li>
      </ul>

      <h2>Base légale et prestataires</h2>
      <p>
        La mesure d&apos;audience repose sur votre consentement, que vous pouvez retirer à tout moment. L&apos;hébergement
        du site et des images est nécessaire à la fourniture du service. Les prestataires techniques sont Vercel
        (hébergement), Google Firebase (base de données et mesure d&apos;audience) et Cloudflare (images). Selon leur
        configuration, certains prestataires peuvent traiter des données hors de l&apos;Espace économique européen avec
        les garanties prévues par la réglementation.
      </p>

      <h2>Cookies</h2>
      <p>
        Votre choix est mémorisé dans le stockage local du navigateur. Les outils de mesure d&apos;audience ne sont
        initialisés qu&apos;après acceptation. Les données de commande échangées dans Instagram restent gérées par Meta.
      </p>
      <div className="mt-5">
        <ConsentReset />
      </div>

      <h2>Durée de conservation</h2>
      <p>
        Le choix de consentement est conservé dans votre navigateur jusqu&apos;à sa suppression ou sa modification.
        Les données analytiques suivent la durée de conservation configurée dans Firebase Analytics. Les échanges
        Instagram sont conservés selon les paramètres et la politique de Meta.
      </p>

      <h2>Vos droits et réclamation</h2>
      <p>
        Selon les conditions prévues par le RGPD, vous pouvez demander l&apos;accès, la rectification, l&apos;effacement,
        la limitation ou l&apos;opposition au traitement de vos données. Écrivez à{" "}
        <a href={`mailto:${SITE.contactEmail}`} className="underline underline-offset-4">{SITE.contactEmail}</a>.
        Vous pouvez également adresser une réclamation à la CNIL : www.cnil.fr.
      </p>
      <p className="mt-8 text-sm">Dernière mise à jour : 2 décembre 2026.</p>
    </article>
  );
}
