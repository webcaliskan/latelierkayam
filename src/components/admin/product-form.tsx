"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type ChangeEvent, type FormEvent } from "react";
import { FirebaseError } from "firebase/app";
import { createProduct, deleteImages, updateProduct, uploadProductImage } from "@/lib/admin";
import { mutateCategory } from "@/lib/admin-categories";
import { useCategories } from "@/lib/hooks";
import { STATUS_LABELS } from "@/lib/catalog";
import type { Product, ProductInput, ProductStatus } from "@/lib/types";

const MAX_IMAGES = 8;
const MAX_FILE_SIZE = 15 * 1024 * 1024;

function uploadErrorMessage(err: unknown): string {
  return err instanceof Error ? err.message : "erreur inconnue.";
}

function saveErrorMessage(err: unknown): string {
  const code = err instanceof FirebaseError ? err.code : "";
  if (code === "database/permission-denied") {
    return "Firebase refuse l'écriture (database/permission-denied). Vérifiez les règles publiées et le nœud atelier-kayam/admins/<UID> = true.";
  }
  if (code === "auth/network-request-failed" || code === "database/network-error") {
    return "Connexion à Firebase impossible. Vérifiez le réseau et réessayez.";
  }
  if (code) return `Échec Firebase (${code}). Vérifiez la configuration de la base et réessayez.`;
  return err instanceof Error ? `Échec de l'enregistrement : ${err.message}` : "Échec de l'enregistrement. Réessayez.";
}

const EMPTY: ProductInput = {
  title: "",
  description: "",
  price: 0,
  category: "",
  materials: "",
  dimensions: "",
  images: [],
  status: "available",
  collection: "notre-selection",
  featured: false,
  unique: true,
};

export function ProductForm({ product }: { product?: Product }) {
  const router = useRouter();
  const { categories } = useCategories();
  const [values, setValues] = useState<ProductInput>(() =>
    product
      ? {
          title: product.title,
          description: product.description,
          price: product.price,
          category: product.category,
          materials: product.materials,
          dimensions: product.dimensions,
          images: product.images,
          status: product.status,
          collection: product.collection,
          featured: product.featured,
          unique: product.unique,
        }
      : EMPTY,
  );
  const [priceText, setPriceText] = useState(product ? String(product.price) : "");
  const [uploading, setUploading] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [categoryError, setCategoryError] = useState<string | null>(null);

  useEffect(() => {
    if (!product && !values.category && categories.length > 0) set("category", categories[0].id);
  }, [categories, product, values.category]);

  const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const onFiles = async (e: ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []);
    e.target.value = "";
    const slots = MAX_IMAGES - values.images.length;
    const valid = selected.filter((file) => file.type.startsWith("image/") && file.size <= MAX_FILE_SIZE);
    const rejected = selected.length - valid.length;
    const files = valid.slice(0, Math.max(0, slots));
    const excess = valid.length - files.length;
    const notices = [
      rejected > 0 ? `${rejected} fichier(s) ignoré(s) : choisissez une image de moins de 15 Mo.` : "",
      excess > 0 || slots <= 0 ? `Maximum ${MAX_IMAGES} photos par création.` : "",
    ].filter(Boolean);
    setError(notices.length ? notices.join(" ") : null);
    if (files.length === 0) return;
    setUploading((n) => n + files.length);
    await Promise.all(
      files.slice(0, slots).map(async (file) => {
        try {
          const url = await uploadProductImage(file);
          setValues((v) => ({ ...v, images: [...v.images, url] }));
        } catch (err) {
          setError(`Échec de l'envoi de « ${file.name} » : ${uploadErrorMessage(err)}`);
        } finally {
          setUploading((n) => n - 1);
        }
      }),
    );
  };

  const moveImage = (from: number, to: number) => {
    if (to < 0 || to >= values.images.length) return;
    const images = [...values.images];
    const [moved] = images.splice(from, 1);
    images.splice(to, 0, moved);
    set("images", images);
  };

  const onCreateCategory = async () => {
    const name = newCategoryName.trim();
    if (!name || creatingCategory) return;
    setCategoryError(null);
    setCreatingCategory(true);
    try {
      const category = await mutateCategory({ action: "create", name });
      if (!category) throw new Error("La catégorie n'a pas été créée.");
      if (category) set("category", category.id);
      setNewCategoryName("");
      setAddingCategory(false);
    } catch (err) {
      setCategoryError(err instanceof Error ? err.message : "Création de la catégorie impossible.");
    } finally {
      setCreatingCategory(false);
    }
  };

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const price = Number(priceText.replace(",", "."));
    if (!values.title.trim()) return setError("Le nom est obligatoire.");
    if (!Number.isFinite(price) || price < 0 || price > 10000) return setError("Prix invalide.");
    if (!categories.some((category) => category.id === values.category)) return setError("Choisissez une catégorie valide.");
    if (values.collection !== "nos-creations" && values.collection !== "notre-selection") return setError("Choisissez une collection valide.");
    if (values.images.length > MAX_IMAGES) return setError(`Maximum ${MAX_IMAGES} photos par création.`);

    const data: ProductInput = {
      ...values,
      title: values.title.trim(),
      description: values.description.trim(),
      materials: values.materials.trim(),
      dimensions: values.dimensions.trim(),
      price: Math.round(price * 100) / 100,
    };

    setSaving(true);
    setError(null);
    try {
      if (product) {
        await updateProduct(product.id, data);
        await deleteImages(product.images.filter((url) => !data.images.includes(url)));
      } else {
        await createProduct(data);
      }
      router.push("/admin");
    } catch (err) {
      console.error("[admin] Product save failed:", err);
      setError(saveErrorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={onSubmit} className="max-w-3xl">
      <Link href="/admin" className="text-sm text-stone hover:text-ink">← Retour à la liste</Link>
      <h1 className="mt-4 text-4xl">
        {product ? `Modifier « ${product.title} »` : "Nouvelle création"}
      </h1>
      {product && <p className="mt-1 text-sm text-stone">Référence {product.reference}</p>}

      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="title" className="label">Nom *</label>
          <input id="title" required maxLength={120} className="input" value={values.title} onChange={(e) => set("title", e.target.value)} />
        </div>

        <div>
          <label htmlFor="price" className="label">Prix (€) *</label>
                <input id="price" required inputMode="decimal" aria-describedby="price-help" className="input" placeholder="25" value={priceText} onChange={(e) => setPriceText(e.target.value)} />
                <p id="price-help" className="mt-1 text-xs text-stone">Montant entre 0 € et 10 000 €, avec deux décimales maximum.</p>
        </div>

        <div>
          <label htmlFor="category" className="label">Catégorie *</label>
          <select
            id="category"
            required
            className="input"
            value={values.category}
            onChange={(e) => set("category", e.target.value)}
          >
            <option value="" disabled>Choisir une catégorie</option>
            {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
          </select>
          <button
            type="button"
            className="mt-2 text-sm underline underline-offset-4"
            onClick={() => {
              setCategoryError(null);
              setAddingCategory((value) => !value);
            }}
          >
            {addingCategory ? "Annuler" : "+ Ajouter une catégorie"}
          </button>
          {addingCategory && (
            <div className="mt-2 flex gap-2">
              <input
                aria-label="Nom de la nouvelle catégorie"
                autoFocus
                maxLength={60}
                className="input"
                placeholder="Nom de la catégorie"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
              />
              <button
                type="button"
                className="btn-outline shrink-0"
                disabled={creatingCategory || !newCategoryName.trim()}
                onClick={() => void onCreateCategory()}
              >
                {creatingCategory ? "Création…" : "Créer"}
              </button>
            </div>
          )}
          {categoryError && <p role="alert" className="mt-2 text-sm text-red-800">{categoryError}</p>}
        </div>

        <div>
          <label htmlFor="collection" className="label">Collection *</label>
          <select id="collection" required className="input" value={values.collection} onChange={(e) => set("collection", e.target.value as ProductInput["collection"])}>
            <option value="nos-creations">Nos créations</option>
            <option value="notre-selection">Notre sélection</option>
          </select>
        </div>

        <div className="sm:col-span-2">
          <label htmlFor="description" className="label">Description</label>
          <textarea id="description" rows={5} maxLength={3000} className="input" value={values.description} onChange={(e) => set("description", e.target.value)} />
        </div>

        <div>
          <label htmlFor="materials" className="label">Matériaux</label>
          <input id="materials" maxLength={300} className="input" placeholder="Acier inoxydable doré, perles d'eau douce" value={values.materials} onChange={(e) => set("materials", e.target.value)} />
        </div>

        <div>
          <label htmlFor="dimensions" className="label">Dimensions</label>
          <input id="dimensions" maxLength={120} className="input" placeholder="Chaîne 42 cm + 5 cm" value={values.dimensions} onChange={(e) => set("dimensions", e.target.value)} />
        </div>

        <div>
          <label htmlFor="status" className="label">Statut</label>
          <select id="status" className="input" value={values.status} onChange={(e) => set("status", e.target.value as ProductStatus)}>
            {(Object.keys(STATUS_LABELS) as ProductStatus[]).map((s) => (
              <option key={s} value={s}>{STATUS_LABELS[s]}</option>
            ))}
          </select>
        </div>

        <div className="flex flex-col justify-end gap-3 pb-1">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-ink" checked={values.unique} onChange={(e) => set("unique", e.target.checked)} />
            Pièce unique
          </label>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" className="h-4 w-4 accent-ink" checked={values.featured} onChange={(e) => set("featured", e.target.checked)} />
            Coup de cœur (mis en avant sur l&apos;accueil)
          </label>
        </div>
      </div>

      <fieldset className="mt-10">
        <legend className="label">Photos ({values.images.length}/{MAX_IMAGES}). La première sert de couverture.</legend>
        <ul className="mt-2 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {values.images.map((url, index) => (
            <li key={url} className="relative">
              <div className="relative aspect-square overflow-hidden bg-cream">
                <Image src={url} alt={`Photo ${index + 1}`} fill sizes="200px" className="object-cover" />
              </div>
              <div className="mt-1 flex justify-between text-sm">
                <div>
                  <button type="button" className="px-1.5 disabled:opacity-30" disabled={index === 0} onClick={() => moveImage(index, index - 1)} aria-label={`Déplacer la photo ${index + 1} vers la gauche`}>←</button>
                  <button type="button" className="px-1.5 disabled:opacity-30" disabled={index === values.images.length - 1} onClick={() => moveImage(index, index + 1)} aria-label={`Déplacer la photo ${index + 1} vers la droite`}>→</button>
                </div>
                <button type="button" className="text-red-700" onClick={() => set("images", values.images.filter((u) => u !== url))} aria-label={`Retirer la photo ${index + 1}`}>
                  Retirer
                </button>
              </div>
            </li>
          ))}
          {values.images.length < MAX_IMAGES && (
            <li>
              <label className="flex aspect-square cursor-pointer flex-col items-center justify-center border border-dashed border-stone/50 text-center text-sm text-stone hover:border-ink hover:text-ink">
                <span className="text-2xl">+</span>
                {uploading > 0 ? `Envoi (${uploading})…` : "Ajouter des photos"}
                <input type="file" accept="image/*" multiple className="sr-only" onChange={onFiles} />
              </label>
            </li>
          )}
        </ul>
        <p className="mt-2 text-xs text-stone">Les photos sont redimensionnées (1600 px max.) et converties en WebP avant l&apos;envoi.</p>
      </fieldset>

      {error && <p role="alert" className="mt-6 bg-red-50 p-3 text-sm text-red-800">{error}</p>}

      <div className="mt-10 flex gap-4">
        <button type="submit" className="btn-primary" disabled={saving || uploading > 0}>
          {saving ? "Enregistrement…" : product ? "Enregistrer" : "Publier la création"}
        </button>
        <Link href="/admin" className="btn-outline">Annuler</Link>
      </div>
    </form>
  );
}
