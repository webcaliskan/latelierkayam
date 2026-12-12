import { CollectionCatalogPage, collectionMetadata } from "@/components/collection-catalog-page";

export const revalidate = 60;
export const metadata = collectionMetadata("Notre sélection", "/notre-selection");

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function NotreSelectionPage({ searchParams }: { searchParams: SearchParams }) {
  return <CollectionCatalogPage collection="notre-selection" title="Notre sélection" searchParams={searchParams} />;
}