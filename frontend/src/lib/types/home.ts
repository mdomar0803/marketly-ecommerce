import type { Product } from "./product";

export interface HomeCategory {
  id: string;
  name: string;
  slug: string;
  product_count: number;
  image_url: string | null;
}

export interface HomePageData {
  featured_categories: HomeCategory[];
  popular_products: Product[];
  daily_best_sells: Product[];
  deals_of_the_day: Product[];
  top_selling: Product[];
  trending_products: Product[];
  recently_added: Product[];
  top_rated: Product[];
}
