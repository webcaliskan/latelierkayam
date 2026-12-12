"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { mutateCategory } from "@/lib/admin-categories";
import { useCategories, useProducts } from "@/lib/hooks";

export function CategoryManager() {
  const { categories, loading } = useCategories();
  const { products } = useProducts();
  const [name, setName] = useState("");
  const [editing, setEditing] = useState<{ id: string; name: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const run = async (action: () => Promise<unknown>) => {
    setSaving(true);
    setError(null);
    setNotice(null);
    try {
      await action();
      setNotice("Catégories mises à jour.");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Opération impossible.");
    } finally {
      setSaving(false);
    }
  };

  const create = async (event: FormEvent) => {
    event.preventDefault();
    await run(async () => {
      await mutateCategory({ action: "create", name });
      setName("");
    });
  };

  return (
    <div className="max-w-3xl">
      <Link href="/admin" className="text-sm text-stone hover:text-ink">← Retour à la liste</Link>
      <h1 className="mt-4 text-4xl">Catégories</h1>

      <form onSubmit={create} className="mt-8 flex flex-wrap gap-3">
        <label htmlFor="new-category" className="sr-only">Nouvelle catégorie</label>
        <input id="new-category" required maxLength={60} className="input min-w-56 flex-1" value={name} onChange={(e) => setName(e.target.value)} placeholder="Nom de la catégorie" />
        <button type="submit" className="btn-primary" disabled={saving}>Ajouter</button>
      </form>

      {error && <p role="alert" className="mt-4 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
      {notice && <p role="status" className="mt-4 text-sm text-gold-deep">{notice}</p>}

      {loading ? <p className="py-10 text-stone">Chargement…</p> : (
        <ul className="mt-8 divide-y divide-sand border-y border-sand">
          {categories.map((category) => {
            const count = products.filter((product) => product.category === category.id).length;
            return (
              <li key={category.id} className="flex flex-wrap items-center gap-3 py-4">
                {editing?.id === category.id ? (
                  <>
                    <label className="sr-only" htmlFor={`category-${category.id}`}>Nom de la catégorie</label>
                    <input id={`category-${category.id}`} maxLength={60} className="input min-w-48 flex-1" value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} />
                    <button type="button" className="text-sm underline" disabled={saving} onClick={() => void run(async () => { await mutateCategory({ action: "rename", categoryId: category.id, name: editing.name }); setEditing(null); })}>Enregistrer</button>
                    <button type="button" className="text-sm text-stone underline" onClick={() => setEditing(null)}>Annuler</button>
                  </>
                ) : (
                  <>
                    <span className="min-w-48 flex-1">{category.name}</span>
                    <span className="text-sm text-stone">{count} produit{count === 1 ? "" : "s"}</span>
                    <button type="button" className="text-sm underline" onClick={() => setEditing({ id: category.id, name: category.name })}>Renommer</button>
                    <button
                      type="button"
                      className="text-sm text-red-700 underline disabled:opacity-40"
                      disabled={saving || count > 0}
                      title={count > 0 ? "Réaffectez les produits avant suppression" : "Supprimer la catégorie"}
                      onClick={() => {
                        if (window.confirm(`Supprimer la catégorie « ${category.name} » ?`)) {
                          void run(() => mutateCategory({ action: "delete", categoryId: category.id }));
                        }
                      }}
                    >Supprimer</button>
                  </>
                )}
              </li>
            );
          })}
          {categories.length === 0 && <li className="py-8 text-sm text-stone">Aucune catégorie enregistrée.</li>}
        </ul>
      )}
    </div>
  );
}