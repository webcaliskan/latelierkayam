import { CollectionCatalogPage, collectionMetadata } from "@/components/collection-catalog-page";

export const revalidate = 60;
export const metadata = collectionMetadata("Nos créations", "/nos-creations");

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default function NosCreationsPage({ searchParams }: { searchParams: SearchParams }) {
  return <CollectionCatalogPage collection="nos-creations" title="Nos créations" searchParams={searchParams} />;
}