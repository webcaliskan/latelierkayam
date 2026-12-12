"use client";

import { onValue, ref } from "firebase/database";
import { useEffect, useState } from "react";
import { getDb } from "./firebase";
import { toProduct, toProducts } from "./products";
import { DB_ROOT } from "./site";
import { toCategories } from "./categories";
import type { Category, Product } from "./types";

export function useCategories(initial?: Category[]) {
  const [categories, setCategories] = useState<Category[]>(initial ?? []);
  const [loading, setLoading] = useState(initial === undefined);

  useEffect(
    () =>
      onValue(
        ref(getDb(), `${DB_ROOT}/categories`),
        (snap) => {
          setCategories(toCategories(snap.val()));
          setLoading(false);
        },
        () => setLoading(false),
      ),
    [],
  );

  return { categories, loading };
}

export function useProducts(initial?: Product[]) {
  const [products, setProducts] = useState<Product[]>(initial ?? []);
  const [loading, setLoading] = useState(initial === undefined);

  useEffect(
    () =>
      onValue(
        ref(getDb(), `${DB_ROOT}/products`),
        (snap) => {
          setProducts(toProducts(snap.val()));
          setLoading(false);
        },
        () => setLoading(false),
      ),
    [],
  );

  return { products, loading };
}

export function useProduct(id: string, initial?: Product | null) {
  const [product, setProduct] = useState<Product | null>(initial ?? null);
  const [loading, setLoading] = useState(initial === undefined);

  useEffect(
    () =>
      onValue(
        ref(getDb(), `${DB_ROOT}/products/${id}`),
        (snap) => {
          setProduct(toProduct(id, snap.val()));
          setLoading(false);
        },
        () => setLoading(false),
      ),
    [id],
  );

  return { product, loading };
}
