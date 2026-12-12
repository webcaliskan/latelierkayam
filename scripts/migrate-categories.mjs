import { loadEnvConfig } from "@next/env";

loadEnvConfig(process.cwd());

const databaseUrl = process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL?.replace(/\/$/, "");
const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
const email = process.env.FIREBASE_ADMIN_EMAIL;
const password = process.env.FIREBASE_ADMIN_PASSWORD;
const root = "atelier-kayam";
const defaultCollection = "notre-selection";
const knownCategories = [
  ["colliers", "Colliers"],
  ["boucles-d-oreilles", "Boucles d'oreilles"],
  ["bracelets", "Bracelets"],
  ["bagues", "Bagues"],
  ["sacs", "Sacs"],
  ["pochettes", "Pochettes"],
  ["chouchous", "Chouchous"],
  ["autres-accessoires", "Autres accessoires"],
];

if (!databaseUrl || !apiKey || !email || !password) {
  throw new Error("Configurez Firebase et FIREBASE_ADMIN_EMAIL/FIREBASE_ADMIN_PASSWORD dans .env.local.");
}

function safeSlug(value) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

function categoryNameFromLegacyId(id) {
  return id
    .replace(/[-_]+/g, " ")
    .replace(/\b\p{L}/gu, (letter) => letter.toLocaleUpperCase("fr-FR"));
}

async function jsonRequest(url, options = {}) {
  const response = await fetch(url, options);
  const value = await response.json().catch(() => null);
  if (!response.ok) throw new Error(`Firebase (${response.status}): ${JSON.stringify(value)}`);
  return value;
}

const auth = await jsonRequest(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ email, password, returnSecureToken: true }),
});
const token = auth.idToken;
const admin = await jsonRequest(`${databaseUrl}/${root}/admins/${auth.localId}.json?auth=${encodeURIComponent(token)}`);
if (admin !== true) throw new Error("Ce compte Firebase n'est pas administrateur dans atelier-kayam/admins.");

const [rawProducts, rawCategories] = await Promise.all([
  jsonRequest(`${databaseUrl}/${root}/products.json?auth=${encodeURIComponent(token)}`),
  jsonRequest(`${databaseUrl}/${root}/categories.json?auth=${encodeURIComponent(token)}`),
]);

const categories = new Map();
const legacyIds = new Map(knownCategories);
for (const [id, value] of Object.entries(rawCategories ?? {})) {
  if (value && typeof value.name === "string") categories.set(id, { name: value.name, slug: id });
}

function ensureCategory(legacyId) {
  const original = typeof legacyId === "string" && legacyId.trim() ? legacyId.trim() : "sans-categorie";
  if (categories.has(original)) return original;
  const name = legacyIds.get(original) ?? (original === "sans-categorie" ? "Sans catégorie" : categoryNameFromLegacyId(original));
  const slug = safeSlug(name) || safeSlug(original);
  if (!slug) throw new Error(`Impossible de convertir l'ancienne catégorie « ${original} ».`);
  const existing = categories.get(slug);
  if (existing && existing.name.trim().toLocaleLowerCase("fr-FR") !== name.trim().toLocaleLowerCase("fr-FR")) {
    throw new Error(`Collision de catégories entre « ${existing.name} » et « ${name} » (slug ${slug}). Corrigez ces données avant la migration.`);
  }
  categories.set(slug, { name, slug });
  return slug;
}

for (const [id, name] of knownCategories) {
  if (!categories.has(id)) categories.set(id, { name, slug: id });
}

const updates = {};
for (const [categoryId, category] of categories) updates[`categories/${categoryId}`] = category;
for (const [productId, product] of Object.entries(rawProducts ?? {})) {
  if (!product || typeof product !== "object") continue;
  const categoryId = ensureCategory(product.category);
  updates[`products/${productId}/category`] = categoryId;
  if (product.collection !== "nos-creations" && product.collection !== "notre-selection") {
    updates[`products/${productId}/collection`] = defaultCollection;
  }
}

const categoryCount = categories.size;
const productCount = Object.keys(rawProducts ?? {}).length;
console.log(`Migration prête : ${categoryCount} catégories, ${productCount} produits.`);
await jsonRequest(`${databaseUrl}/${root}.json?auth=${encodeURIComponent(token)}`, {
  method: "PATCH",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify(updates),
});
console.log("Migration terminée. Les produits historiques sont affectés à « Notre sélection ».");