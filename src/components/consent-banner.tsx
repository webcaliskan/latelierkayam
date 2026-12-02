"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getConsent, initAnalyticsIfConsented, setConsent, type Consent } from "@/lib/analytics";

export function ConsentBanner() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (getConsent() === null) setVisible(true);
    else initAnalyticsIfConsented();
  }, []);

  if (!visible) return null;

  const choose = (value: Consent) => {
    setConsent(value);
    setVisible(false);
  };

  return (
    <div
      role="dialog"
      aria-live="polite"
      aria-label="Consentement aux cookies"
      className="animate-fade-up fixed inset-x-3 bottom-3 z-50 mx-auto max-w-xl border border-sand bg-ivory p-5 shadow-lg sm:inset-x-6"
    >
      <p className="text-sm leading-relaxed">
        Nous utilisons des cookies de mesure d&apos;audience (Google Analytics) pour savoir quelles créations vous
        plaisent. Ils ne sont déposés qu&apos;avec votre accord.{" "}
        <Link href="/confidentialite" className="underline underline-offset-4">En savoir plus</Link>
      </p>
      <div className="mt-4 flex flex-wrap gap-3">
        <button type="button" className="btn-primary px-5 py-2.5" onClick={() => choose("granted")}>
          Accepter
        </button>
        <button type="button" className="btn-outline px-5 py-2.5" onClick={() => choose("denied")}>
          Refuser
        </button>
      </div>
    </div>
  );
}

export function ConsentReset() {
  return (
    <button
      type="button"
      className="btn-outline"
      onClick={() => {
        setConsent(null);
        window.location.reload();
      }}
    >
      Modifier mon choix de cookies
    </button>
  );
}
