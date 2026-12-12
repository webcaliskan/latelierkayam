import { getFirebaseAuth } from "./firebase";
import type { Category } from "./types";

export async function mutateCategory(input: {
  action: "create" | "rename" | "delete";
  categoryId?: string;
  name?: string;
}): Promise<Category | null> {
  const user = getFirebaseAuth().currentUser;
  if (!user) throw new Error("Connectez-vous avec un compte administrateur.");

  const response = await fetch("/api/admin/categories", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${await user.getIdToken()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify(input),
  });
  const result = (await response.json().catch(() => ({}))) as { category?: Category; error?: string };
  if (!response.ok) throw new Error(result.error ?? "Opération de catégorie impossible.");
  return result.category ?? null;
}