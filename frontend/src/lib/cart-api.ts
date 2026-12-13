import authApi from "@/lib/axios";
import type { CartItem, CartSummary } from "@/lib/types/cart";

/**
 * Session-bearing cart calls. The shared axios instance carries the access
 * token cookie and transparently refreshes + retries on a 401.
 */

const jsonConfig = {
  headers: { "Content-Type": "application/json" },
} as const;

export async function getCart(): Promise<CartSummary> {
  const response = await authApi.get<CartSummary>("/api/carts");
  return response.data;
}

export async function addCartItem(
  productId: string,
  quantity = 1,
): Promise<CartItem> {
  const response = await authApi.post<CartItem>(
    "/api/carts/add",
    { product_id: productId, quantity },
    jsonConfig,
  );
  return response.data;
}

export async function increaseCartItem(productId: string): Promise<void> {
  await authApi.patch(`/api/carts/increase/${productId}`);
}

export async function decreaseCartItem(productId: string): Promise<void> {
  await authApi.patch(`/api/carts/decrease/${productId}`);
}

export async function deleteCartItem(itemId: string): Promise<void> {
  await authApi.delete(`/api/carts/delete/${itemId}`);
}
