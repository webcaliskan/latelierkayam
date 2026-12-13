"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { SITE } from "@/lib/site";
import { InstagramIcon, MailIcon } from "./icons";

const NAV = [
  { href: "/notre-selection", label: "Nos produits" },
  { href: "/#atelier", label: "L'atelier" },
  { href: "/infos", label: "Infos pratiques" },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [pathname]);

  return (
    <header className="sticky top-0 z-40 border-b border-sand/70 bg-ivory/90 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between sm:h-20">
        <Link href="/" className="flex items-center gap-3 font-serif text-2xl tracking-wide sm:text-3xl">
          <Image src="/logo.jpeg" alt="" width={48} height={48} priority className="h-10 w-10 rounded-full sm:h-12 sm:w-12" />
          <span>
            L&apos;Atelier <span className="italic text-gold-deep">Kayam</span>
          </span>
        </Link>

        <nav aria-label="Navigation principale" className="hidden items-center gap-8 md:flex">
          {NAV.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="text-sm tracking-widest uppercase transition-colors hover:text-gold-deep"
              aria-current={pathname === item.href ? "page" : undefined}
            >
              {item.label}
            </Link>
          ))}
          <a
            href={`mailto:${SITE.contactEmail}`}
            className="flex items-center gap-2 rounded-full border border-sand px-3 py-2 text-sm transition-colors hover:border-gold-deep hover:text-gold-deep xl:px-4"
            aria-label={`Nous écrire à ${SITE.contactEmail}`}
          >
            <MailIcon className="h-4 w-4" />
            <span className="hidden xl:inline">{SITE.contactEmail}</span>
          </a>
          <a
            href={SITE.instagramUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="transition-colors hover:text-gold-deep"
            aria-label="Instagram @latelierkayam (nouvel onglet)"
          >
            <InstagramIcon />
          </a>
        </nav>

        <button
          type="button"
          className="p-2 md:hidden"
          aria-expanded={open}
          aria-controls="menu-mobile"
          aria-label={open ? "Fermer le menu" : "Ouvrir le menu"}
          onClick={() => setOpen((v) => !v)}
        >
          <span aria-hidden="true" className="block h-px w-6 bg-ink" />
          <span aria-hidden="true" className="mt-2 block h-px w-6 bg-ink" />
        </button>
      </div>

      {open && (
        <nav
          id="menu-mobile"
          aria-label="Navigation mobile"
          className="animate-fade-in border-t border-sand/70 bg-ivory md:hidden"
        >
          <ul className="container-page flex flex-col py-4">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link href={item.href} className="block py-3 font-serif text-xl">
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <a
                href={`mailto:${SITE.contactEmail}`}
                className="flex items-center gap-2 py-3 font-serif text-xl"
              >
                <MailIcon /> {SITE.contactEmail}
              </a>
            </li>
            <li>
              <a
                href={SITE.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 py-3 font-serif text-xl"
              >
                <InstagramIcon /> @{SITE.instagramHandle}
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
