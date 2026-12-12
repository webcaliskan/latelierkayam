export type ProductStatus = "available" | "reserved" | "sold";
export type ProductCollection = "nos-creations" | "notre-selection";

export interface Category {
  id: string;
  name: string;
  slug: string;
}

export interface ProductInput {
  title: string;
  description: string;
  price: number;
  category: string;
  materials: string;
  dimensions: string;
  images: string[];
  status: ProductStatus;
  collection: ProductCollection;
  featured: boolean;
  unique: boolean;
}

export interface Product extends ProductInput {
  id: string;
  reference: string;
  order: number;
  createdAt: number;
  updatedAt: number;
}
