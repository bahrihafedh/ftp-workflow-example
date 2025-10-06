import { Company } from './user.model';

export interface Product {
  id: number;
  name: string;
  description: string;
  sku: string;
  price: number;
  minimumOrderQuantity: number;
  stockQuantity: number;
  unit: string;
  imageUrl: string;
  categoryId: number;
  categoryName: string;
  company: Company;
  images: string[];
  averageRating: number;
  reviewCount: number;
}

export interface ProductSearchParams {
  searchTerm?: string;
  categoryId?: number;
  minPrice?: number;
  maxPrice?: number;
  page: number;
  pageSize: number;
}

export interface ProductSearchResponse {
  products: Product[];
  totalCount: number;
  page: number;
  pageSize: number;
  totalPages: number;
}

export interface CreateProduct {
  name: string;
  description: string;
  sku: string;
  price: number;
  minimumOrderQuantity: number;
  stockQuantity: number;
  unit: string;
  imageUrl: string;
  categoryId: number;
}
