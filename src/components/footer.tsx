import Image from "next/image";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { InstagramIcon, MailIcon } from "./icons";

export function Footer() {
  return (
    <footer className="mt-24 border-t border-sand bg-cream">
      <div className="container-page grid gap-10 py-14 sm:grid-cols-3">
        <div>
          <Image src="/logo.jpeg" alt="Logo L'Atelier Kayam Bijoux" width={96} height={96} className="h-24 w-24 rounded-full" />
          <p className="mt-4 font-serif text-2xl">
            L&apos;Atelier <span className="italic text-gold-deep">Kayam</span>
          </p>
          <p className="mt-3 text-sm leading-relaxed text-stone">
            Bijoux et accessoires faits main à {SITE.city} ({SITE.region}).
          </p>
        </div>

        <nav aria-label="Liens du pied de page">
          <p className="eyebrow mb-4">Navigation</p>
          <ul className="space-y-2 text-sm">
            <li><Link href="/nos-creations" className="hover:text-gold-deep">Nos créations</Link></li>
            <li><Link href="/notre-selection" className="hover:text-gold-deep">Notre sélection</Link></li>
            <li><Link href="/infos" className="hover:text-gold-deep">Infos pratiques &amp; FAQ</Link></li>
            <li><Link href="/conditions-generales" className="hover:text-gold-deep">Conditions générales</Link></li>
            <li><Link href="/mentions-legales" className="hover:text-gold-deep">Mentions légales</Link></li>
            <li><Link href="/confidentialite" className="hover:text-gold-deep">Confidentialité</Link></li>
          </ul>
        </nav>

        <div>
          <p className="eyebrow mb-4">Commander</p>
          <p className="text-sm leading-relaxed text-stone">
            Toutes les commandes se passent par message privé sur Instagram.
          </p>
          <ul className="mt-4 space-y-3 text-sm">
            <li>
              <a
                href={SITE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 hover:text-gold-deep"
              >
                <InstagramIcon /> @{SITE.instagramHandle}
              </a>
            </li>
            <li>
              <a
                href={`mailto:${SITE.contactEmail}`}
                className="inline-flex items-center gap-2 hover:text-gold-deep"
              >
                <MailIcon /> {SITE.contactEmail}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <p className="border-t border-sand py-5 text-center text-xs text-stone">
        © {new Date().getFullYear()} {SITE.name}. Fait main avec soin.
      </p>
    </footer>
  );
}
