import { STATUS_LABELS } from "@/lib/catalog";
import type { ProductStatus } from "@/lib/types";

const STYLES: Record<ProductStatus, string> = {
  available: "bg-ivory/90 text-ink",
  reserved: "bg-gold text-ink",
  sold: "bg-ink text-ivory",
};

export function StatusBadge({ status }: { status: ProductStatus }) {
  return (
    <span className={`px-2.5 py-1 text-[0.7rem] font-normal tracking-widest uppercase ${STYLES[status]}`}>
      {STATUS_LABELS[status]}
    </span>
  );
}
