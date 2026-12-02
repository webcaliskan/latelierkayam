import type { Metadata } from "next";
import { InstagramIcon } from "@/components/icons";
import { JsonLd } from "@/components/json-ld";
import { SITE } from "@/lib/site";

export const metadata: Metadata = {
  title: "Infos pratiques & FAQ",
  description:
    "Comment commander, remise en main propre à Andrézieux-Bouthéon, envoi postal, délais de réponse : toutes les infos pratiques de L'Atelier Kayam.",
  alternates: { canonical: "/infos" },
};

const STEPS = [
  { title: "Choisissez", text: "Repérez la création qui vous plaît sur le site." },
  { title: "Écrivez-moi", text: "Cliquez sur « Commander sur Instagram » : le message est copié, il suffit de le coller." },
  { title: "Recevez", text: "On convient ensemble du paiement et de la remise en main propre ou de l'envoi." },
];

const FAQ = [
  {
    q: "Comment passer commande ?",
    a: "Toutes les commandes passent par message privé sur Instagram (@latelierkayam). Depuis une fiche produit, le bouton « Commander sur Instagram » prépare un message avec le nom et la référence de la création.",
  },
  {
    q: "Comment se passe le paiement ?",
    a: "Il n'y a pas de paiement sur le site. Les modalités de paiement vous sont indiquées dans la conversation Instagram, une fois la commande confirmée.",
  },
  {
    q: "Puis-je récupérer ma commande en main propre ?",
    a: "Oui, la remise en main propre est possible à Andrézieux-Bouthéon et dans les alentours (Loire, 42). Le lieu et l'horaire se fixent ensemble par message.",
  },
  {
    q: "Envoyez-vous par la poste ?",
    a: "Oui, les créations peuvent être expédiées partout en France. Les frais et le délai d'envoi vous sont communiqués avant validation.",
  },
  {
    q: "Une création est vendue, puis-je avoir la même ?",
    a: "Beaucoup de pièces sont uniques, mais je peux souvent réaliser une création similaire. Utilisez le bouton « Demander une pièce similaire » sur la fiche produit.",
  },
  {
    q: "Proposez-vous des créations personnalisées ?",
    a: "Selon les pièces, des personnalisations sont possibles (couleur, longueur, finitions). Écrivez-moi sur Instagram pour en discuter.",
  },
  {
    q: "Comment entretenir mes bijoux ?",
    a: "Évitez le contact avec l'eau, le parfum et les crèmes, retirez-les pour dormir ou faire du sport, et rangez-les à l'abri de l'humidité, idéalement dans une pochette.",
  },
];

export default function InfosPage() {
  return (
    <div className="container-page py-12 sm:py-16">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: FAQ.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }}
      />

      <header className="max-w-2xl">
        <p className="eyebrow">Infos pratiques</p>
        <h1 className="mt-3 text-5xl">Commander, simplement</h1>
      </header>

      <ol className="mt-12 grid gap-8 sm:grid-cols-3">
        {STEPS.map((step, i) => (
          <li key={step.title} className="border-t border-ink pt-5">
            <p className="font-serif text-4xl italic text-gold-deep">0{i + 1}</p>
            <h2 className="mt-2 text-2xl">{step.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone">{step.text}</p>
          </li>
        ))}
      </ol>

      <div className="mt-16 grid gap-6 sm:grid-cols-3">
        {[
          { title: "Main propre", text: `Possible à ${SITE.city} et alentours (${SITE.region}, 42).` },
          { title: "Envoi postal", text: "Expédition soignée partout en France." },
          { title: "Réponse rapide", text: "Je réponds à vos messages sous 24 à 48 h." },
        ].map((item) => (
          <div key={item.title} className="bg-cream p-6">
            <h2 className="text-2xl">{item.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-stone">{item.text}</p>
          </div>
        ))}
      </div>

      <section className="mx-auto mt-20 max-w-3xl" aria-labelledby="faq-title">
        <h2 id="faq-title" className="text-4xl">Questions fréquentes</h2>
        <div className="mt-8 divide-y divide-sand border-y border-sand">
          {FAQ.map((item) => (
            <details key={item.q} className="group py-5">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-serif text-xl">
                {item.q}
                <span aria-hidden="true" className="text-2xl text-gold-deep transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="mt-3 leading-relaxed text-stone">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      <div className="mt-16 text-center">
        <a href={SITE.instagramDmUrl} target="_blank" rel="noopener noreferrer" className="btn-primary">
          <InstagramIcon /> M&apos;écrire sur Instagram
        </a>
      </div>
    </div>
  );
}
