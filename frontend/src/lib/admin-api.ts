import authApi from "@/lib/axios";
import type { Category } from "@/lib/types/category";
import type { Product } from "@/lib/types/product";
import type {
  AdminAccessResponse,
  AdminPayment,
  PaginatedAdminOrders,
  PaginatedAdminUsers,
  ShippingStatus,
  ShippingStatusRecord,
} from "@/lib/types/admin";

export interface CreateProductInput {
  title: string;
  description: string;
  brand?: string;
  price: number;
  originalPrice?: number | null;
  stockQuantity: number;
  rating?: number;
  reviewCount?: number;
  soldCount?: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  categoryIds: string[];
  image: File;
}

export interface UpdateProductInput {
  title: string;
  description: string;
  brand?: string;
  price: number;
  originalPrice?: number | null;
  stockQuantity: number;
  rating?: number;
  reviewCount?: number;
  soldCount?: number;
  isFeatured?: boolean;
  isTrending?: boolean;
  categoryIds?: string[];
  image?: File | null;
}

export interface AdminOrderQuery {
  page?: number;
  limit?: number;
  status?: string;
  shippingStatus?: string;
  dateFrom?: string;
  dateTo?: string;
  search?: string;
}

export interface AdminPaymentQuery {
  status?: string;
  gateway?: string;
}

export interface AdminUserQuery {
  page?: number;
  limit?: number;
  search?: string;
}

export async function createProduct(
  input: CreateProductInput,
): Promise<Product> {
  const formData = new FormData();
  formData.append("title", input.title);
  formData.append("price", String(input.price));
  formData.append("stock_quantity", String(input.stockQuantity));

  if (input.description.trim()) {
    formData.append("description", input.description.trim());
  }

  if (input.brand?.trim()) {
    formData.append("brand", input.brand.trim());
  }

  if (input.originalPrice != null) {
    formData.append("original_price", String(input.originalPrice));
  }

  formData.append("rating", String(input.rating ?? 0));
  formData.append("review_count", String(input.reviewCount ?? 0));
  formData.append("sold_count", String(input.soldCount ?? 0));
  formData.append("is_featured", String(input.isFeatured ?? false));
  formData.append("is_trending", String(input.isTrending ?? false));

  input.categoryIds.forEach((categoryId) => {
    formData.append("category_ids", categoryId);
  });

  formData.append("image_url", input.image);

  const response = await authApi.post<Product>("/api/products/", formData);
  return response.data;
}

export async function updateProduct(
  productId: string,
  input: UpdateProductInput,
): Promise<Product> {
  const formData = new FormData();
  formData.append("title", input.title);
  formData.append("description", input.description);
  formData.append("price", String(input.price));
  formData.append("stock_quantity", String(input.stockQuantity));

  if (input.brand !== undefined) {
    formData.append("brand", input.brand.trim());
  }

  if (input.originalPrice != null) {
    formData.append("original_price", String(input.originalPrice));
  }

  if (input.rating !== undefined) {
    formData.append("rating", String(input.rating));
  }

  if (input.reviewCount !== undefined) {
    formData.append("review_count", String(input.reviewCount));
  }

  if (input.soldCount !== undefined) {
    formData.append("sold_count", String(input.soldCount));
  }

  if (input.isFeatured !== undefined) {
    formData.append("is_featured", String(input.isFeatured));
  }

  if (input.isTrending !== undefined) {
    formData.append("is_trending", String(input.isTrending));
  }

  input.categoryIds?.forEach((categoryId) => {
    formData.append("category_ids", categoryId);
  });

  if (input.image) {
    formData.append("image_url", input.image);
  }

  const response = await authApi.patch<Product>(
    `/api/products/${productId}`,
    formData,
  );
  return response.data;
}

export async function deleteProduct(productId: string): Promise<void> {
  await authApi.delete(`/api/products/${productId}`);
}

export async function createCategory(name: string): Promise<Category> {
  const response = await authApi.post<Category>(
    "/api/products/category",
    { name },
    { headers: { "Content-Type": "application/json" } },
  );
  return response.data;
}

export async function deleteCategory(categoryId: string): Promise<void> {
  await authApi.delete(`/api/products/category/${categoryId}`);
}

export async function updateCategory(
  categoryId: string,
  name: string,
): Promise<Category> {
  const response = await authApi.patch<Category>(
    `/api/products/category/${categoryId}`,
    { name },
    { headers: { "Content-Type": "application/json" } },
  );
  return response.data;
}

export async function getAdminOrders(
  query: AdminOrderQuery = {},
): Promise<PaginatedAdminOrders> {
  const response = await authApi.get<PaginatedAdminOrders>("/api/admin/orders", {
    params: {
      page: query.page,
      limit: query.limit,
      status: query.status,
      shipping_status: query.shippingStatus,
      date_from: query.dateFrom,
      date_to: query.dateTo,
      search: query.search,
    },
  });
  return response.data;
}

export async function getAdminPayments(
  query: AdminPaymentQuery = {},
): Promise<AdminPayment[]> {
  const response = await authApi.get<AdminPayment[]>("/api/admin/payments", {
    params: query,
  });
  return response.data;
}

export async function getAdminUsers(
  query: AdminUserQuery = {},
): Promise<PaginatedAdminUsers> {
  const response = await authApi.get<PaginatedAdminUsers>("/api/admin/users", {
    params: query,
  });
  return response.data;
}

export async function updateShippingStatus(
  orderId: string,
  status: ShippingStatus,
): Promise<ShippingStatusRecord> {
  const response = await authApi.patch<ShippingStatusRecord>(
    `/api/shippings/status/${orderId}`,
    { status },
    { headers: { "Content-Type": "application/json" } },
  );
  return response.data;
}

export async function verifyAdminAccess(): Promise<AdminAccessResponse> {
  const response = await authApi.get<AdminAccessResponse>("/api/account/admin");
  return response.data;
}
