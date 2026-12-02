"use client";

import { useCallback, useState } from "react";
import { track } from "@/lib/analytics";
import { buildOrderMessage } from "@/lib/instagram";
import { SITE } from "@/lib/site";
import type { Product } from "@/lib/types";
import { InstagramIcon } from "./icons";
import { Toast } from "./toast";

export function OrderButton({ product }: { product: Product }) {
  const [toast, setToast] = useState<string | null>(null);
  const closeToast = useCallback(() => setToast(null), []);
  const sold = product.status === "sold";

  // A real link (not window.open) so the DM opens without being blocked as a popup.
  const handleClick = () => {
    const message = buildOrderMessage(product, `${window.location.origin}/produit/${product.id}`);
    const fallback = `Indiquez la référence ${product.reference} dans votre message.`;
    if (navigator.clipboard) {
      navigator.clipboard.writeText(message).then(
        () => setToast("Message copié, collez-le dans la conversation"),
        () => setToast(fallback),
      );
    } else {
      setToast(fallback);
    }
    void track("click_order_instagram", { productId: product.id, reference: product.reference, status: product.status });
  };

  return (
    <div>
      <a
        href={SITE.instagramDmUrl}
        target="_blank"
        rel="noopener noreferrer"
        onClick={handleClick}
        className={`${sold ? "btn-outline" : "btn-primary"} w-full sm:w-auto`}
      >
        <InstagramIcon />
        {sold ? "Demander une pièce similaire" : "Commander sur Instagram"}
        <span className="sr-only">(ouvre Instagram dans un nouvel onglet)</span>
      </a>
      <p className="mt-3 text-sm text-stone">
        Votre message est copié automatiquement : il suffit de le coller dans la conversation.
      </p>
      <Toast message={toast} onClose={closeToast} />
    </div>
  );
}
