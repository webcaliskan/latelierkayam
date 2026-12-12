import { NextResponse } from "next/server";
import { categorySlug, normalizeCategoryName } from "@/lib/categories";
import { verifyAdmin } from "@/lib/admin-auth";
import { DB_ROOT } from "@/lib/site";

const DB_URL = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL;
const MAX_CATEGORY_NAME = 60;

function tokenFrom(request: Request): string | null {
  return request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1] ?? null;
}

function categoryPath(path: string, token: string): string {
  if (!DB_URL) throw new Error("Firebase Realtime Database n'est pas configurée.");
  const suffix = path ? `/${path}` : "";
  return `${DB_URL}/${DB_ROOT}${suffix}.json?auth=${encodeURIComponent(token)}`;
}

async function readDatabase(path: string, token: string): Promise<unknown> {
  const response = await fetch(categoryPath(path, token), { cache: "no-store" });
  if (!response.ok) throw new Error("Lecture de la base Firebase impossible.");
  return response.json();
}

async function writeDatabase(path: string, token: string, method: "PUT" | "PATCH" | "DELETE", body?: unknown) {
  const response = await fetch(categoryPath(path, token), {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
    cache: "no-store",
  });
  if (!response.ok) {
    if (response.status === 401 || response.status === 403) throw new Error("Firebase a refusé l'opération. Vérifiez les règles admin.");
    throw new Error("Écriture Firebase refusée. Vérifiez les règles et réessayez.");
  }
  return response.json().catch(() => null);
}

function jsonError(message: string, status = 400) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  const token = tokenFrom(request);
  if (!token || !(await verifyAdmin(request))) return jsonError("Connexion administrateur requise.", 401);
  if (!DB_URL) return jsonError("Firebase Realtime Database n'est pas configurée.", 503);

  let body: { action?: string; categoryId?: string; name?: string };
  try {
    const parsed: unknown = await request.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return jsonError("Requête invalide.");
    body = parsed as typeof body;
  } catch {
    return jsonError("Requête invalide.");
  }
  if (
    (body.action === "rename" || body.action === "delete") &&
    (typeof body.categoryId !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(body.categoryId))
  ) return jsonError("Identifiant de catégorie invalide.");

  try {
    const categories = (await readDatabase("categories", token)) as Record<string, { name?: string; slug?: string }> | null;

    if (body.action === "create" || body.action === "rename") {
      const name = typeof body.name === "string" ? body.name.trim().replace(/\s+/g, " ") : "";
      if (!name || name.length > MAX_CATEGORY_NAME) return jsonError(`Le nom doit contenir entre 1 et ${MAX_CATEGORY_NAME} caractères.`);
      const slug = categorySlug(name);
      if (!slug || slug.length > MAX_CATEGORY_NAME) return jsonError("Ce nom ne permet pas de générer un slug valide.");

      const currentId = body.action === "rename" ? body.categoryId : undefined;
      if (body.action === "rename" && (!currentId || !categories?.[currentId])) return jsonError("Catégorie introuvable.", 404);
      const duplicateName = Object.entries(categories ?? {}).some(
        ([id, category]) => id !== currentId && normalizeCategoryName(category.name ?? "") === normalizeCategoryName(name),
      );
      if (duplicateName) return jsonError("Une catégorie porte déjà ce nom.", 409);

      if (body.action === "create") {
        if (categories?.[slug]) return jsonError("Ce slug est déjà utilisé par une autre catégorie. Choisissez un nom différent.", 409);
        await writeDatabase(`categories/${slug}`, token, "PUT", { name, slug });
        return NextResponse.json({ category: { id: slug, name, slug } }, { status: 201 });
      }

      const oldId = currentId as string;
      const oldCategory = categories?.[oldId];
      if (!oldCategory) return jsonError("Catégorie introuvable.", 404);
      if (slug !== oldId && categories?.[slug]) return jsonError("Ce slug est déjà utilisé par une autre catégorie.", 409);

      const products = (await readDatabase("products", token)) as Record<string, { category?: string }> | null;
      const updates: Record<string, unknown> = {};
      if (slug !== oldId) {
        updates[`categories/${oldId}`] = null;
        updates[`categories/${slug}`] = { name, slug };
        Object.entries(products ?? {}).forEach(([productId, product]) => {
          if (product.category === oldId) updates[`products/${productId}/category`] = slug;
        });
      } else {
        updates[`categories/${oldId}`] = { name, slug };
      }
      await writeDatabase("", token, "PATCH", updates);
      return NextResponse.json({ category: { id: slug, name, slug } });
    }

    if (body.action === "delete") {
      const categoryId = body.categoryId;
      if (!categoryId || !categories?.[categoryId]) return jsonError("Catégorie introuvable.", 404);
      const products = (await readDatabase("products", token)) as Record<string, { category?: string }> | null;
      const attachedCount = Object.values(products ?? {}).filter((product) => product.category === categoryId).length;
      if (attachedCount > 0) return jsonError(`Suppression impossible : ${attachedCount} produit(s) utilisent cette catégorie. Réaffectez-les d'abord.`, 409);
      await writeDatabase(`categories/${categoryId}`, token, "DELETE");
      return NextResponse.json({ deleted: true });
    }

    return jsonError("Action de catégorie inconnue.");
  } catch (error) {
    return jsonError(error instanceof Error ? error.message : "Opération impossible.", 500);
  }
}