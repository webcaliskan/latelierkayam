import {
  push,
  ref,
  remove,
  runTransaction,
  serverTimestamp,
  set,
  update,
} from "firebase/database";
import { getDb, getFirebaseAuth } from "./firebase";
import { compressImage } from "./image";
import { DB_ROOT } from "./site";
import type { ProductInput } from "./types";

async function nextReference(): Promise<string> {
  let result;
  try {
    result = await runTransaction(ref(getDb(), `${DB_ROOT}/meta/referenceCounter`), (current) =>
      typeof current === "number" ? current + 1 : 1,
    );
  } catch (err) {
    const detail = err instanceof Error ? err.message : "Permission refusée";
    throw new Error(`Compteur de références refusé : ${detail}`);
  }
  const value = result.snapshot.val() as number;
  return `KAY-${String(value).padStart(4, "0")}`;
}

export async function createProduct(input: ProductInput): Promise<string> {
  const reference = await nextReference();
  const newRef = push(ref(getDb(), `${DB_ROOT}/products`));
  try {
    await set(newRef, {
      ...input,
      reference,
      // Negative timestamp puts new products first by default.
      order: -Date.now(),
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (err) {
    const detail = err instanceof Error ? err.message : "Permission refusée";
    throw new Error(`Écriture du produit refusée : ${detail}`);
  }
  return newRef.key as string;
}

export async function updateProduct(id: string, changes: Partial<ProductInput>) {
  await update(ref(getDb(), `${DB_ROOT}/products/${id}`), { ...changes, updatedAt: serverTimestamp() });
}

export async function deleteProduct(id: string, images: string[]) {
  await remove(ref(getDb(), `${DB_ROOT}/products/${id}`));
  await deleteImages(images);
}

export async function reorderProducts(ids: string[]) {
  const changes: Record<string, unknown> = {};
  ids.forEach((id, index) => {
    changes[`${id}/order`] = index;
    changes[`${id}/updatedAt`] = serverTimestamp();
  });
  await update(ref(getDb(), `${DB_ROOT}/products`), changes);
}

async function authHeader(): Promise<Record<string, string>> {
  const user = getFirebaseAuth().currentUser;
  if (!user) throw new Error("Non connectée");
  return { Authorization: `Bearer ${await user.getIdToken()}` };
}

export async function uploadProductImage(file: File): Promise<string> {
  const { blob } = await compressImage(file);
  const res = await fetch("/api/upload", {
    method: "POST",
    headers: { ...(await authHeader()), "Content-Type": blob.type },
    body: blob,
  });
  const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
  if (!res.ok || !data.url) throw new Error(data.error ?? `Erreur ${res.status}`);
  return data.url;
}

export async function deleteImages(urls: string[]) {
  const headers = await authHeader();
  await Promise.allSettled(
    urls.map((url) => fetch(`/api/upload?url=${encodeURIComponent(url)}`, { method: "DELETE", headers })),
  );
}
