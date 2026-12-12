import { Category } from "./category";

export interface Product {
  id: string;
  title: string;
  description: string;
  brand?: string | null;
  price: number;
  original_price?: number | null;
  stock_quantity: number;
  rating?: number;
  review_count?: number;
  sold_count?: number;
  is_featured?: boolean;
  is_trending?: boolean;
  slug: string;
  categories: Category[];
  image_url: string;
  created_at: string;
  updated_at: string;
}

export interface ProductApiResponse {
  total: number;
  page: number;
  limit: number;
  items: Product[];
}
