import { formatPrice } from "./catalog";
import type { Product } from "./types";

export function buildOrderMessage(product: Product, productUrl: string): string {
  if (product.status === "sold") {
    return `Bonjour ! J'ai vu "${product.title}" (réf. ${product.reference}) sur votre site. Il est vendu : serait-il possible d'avoir une pièce similaire ? ${productUrl}`;
  }
  return `Bonjour ! Je suis intéressé(e) par "${product.title}" (réf. ${product.reference}) à ${formatPrice(product.price)} : ${productUrl}`;
}
