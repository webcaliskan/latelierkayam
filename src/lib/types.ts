export type ProductStatus = "available" | "reserved" | "sold";

export interface ProductInput {
  title: string;
  description: string;
  price: number;
  category: string;
  materials: string;
  dimensions: string;
  images: string[];
  status: ProductStatus;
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
