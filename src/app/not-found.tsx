import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-page py-28 text-center">
      <p className="eyebrow">Erreur 404</p>
      <h1 className="mt-4 text-5xl">Cette page s&apos;est égarée</h1>
      <p className="mt-4 text-stone">La création que vous cherchez n&apos;existe plus ou a changé d&apos;adresse.</p>
      <Link href="/notre-selection" className="btn-primary mt-10">Voir notre sélection</Link>
    </div>
  );
}
