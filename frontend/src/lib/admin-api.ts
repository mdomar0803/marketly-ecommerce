import authApi from "@/lib/axios";
import type { Category } from "@/lib/types/category";
import type { Product } from "@/lib/types/product";
import type {
  AdminAccessResponse,
  ShippingStatus,
  ShippingStatusRecord,
} from "@/lib/types/admin";

export interface CreateProductInput {
  title: string;
  description: string;
  price: number;
  stockQuantity: number;
  categoryIds: string[];
  image: File;
}

export interface UpdateProductInput {
  title: string;
  description: string;
  price: number;
  stockQuantity: number;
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
