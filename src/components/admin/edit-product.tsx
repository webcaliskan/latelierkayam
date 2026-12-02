"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { get, ref } from "firebase/database";
import { getDb } from "@/lib/firebase";
import { isValidProductId, toProduct } from "@/lib/products";
import { DB_ROOT } from "@/lib/site";
import type { Product } from "@/lib/types";
import { ProductForm } from "./product-form";

// One-time read: a live subscription would overwrite the form while editing.
export function EditProduct({ id }: { id: string }) {
  const [state, setState] = useState<{ loading: boolean; product: Product | null }>({ loading: true, product: null });

  useEffect(() => {
    if (!isValidProductId(id)) return setState({ loading: false, product: null });
    get(ref(getDb(), `${DB_ROOT}/products/${id}`))
      .then((snap) => setState({ loading: false, product: toProduct(id, snap.val()) }))
      .catch(() => setState({ loading: false, product: null }));
  }, [id]);

  if (state.loading) return <p className="py-16 text-center text-stone">Chargement…</p>;
  if (!state.product) {
    return (
      <div className="py-16 text-center">
        <p className="font-serif text-2xl">Création introuvable.</p>
        <Link href="/admin" className="btn-outline mt-6">Retour</Link>
      </div>
    );
  }
  return <ProductForm product={state.product} />;
}
