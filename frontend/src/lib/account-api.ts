import { isAxiosError } from "axios";

import authApi from "@/lib/axios";
import type {
  AccountOrder,
  CheckoutInput,
  MessageResponse,
  Payment,
  ReorderResult,
  ShippingAddress,
  ShippingAddressInput,
  ShippingStatusRecord,
} from "@/lib/types/account";

/**
 * Session-bearing account calls. These go through the shared axios instance so
 * the HTTP-only access token cookie is sent and a 401 can refresh + replay.
 */

const jsonConfig = {
  headers: { "Content-Type": "application/json" },
} as const;

export async function getAccountOrders(): Promise<AccountOrder[]> {
  const response = await authApi.get<AccountOrder[]>("/api/orders/");
  return response.data;
}

export async function getAccountOrder(orderId: string): Promise<AccountOrder> {
  const response = await authApi.get<AccountOrder>(`/api/orders/${orderId}`);
  return response.data;
}

export async function cancelAccountOrder(
  orderId: string,
): Promise<AccountOrder> {
  const response = await authApi.patch<AccountOrder>(
    `/api/orders/cancel/${orderId}`,
  );
  return response.data;
}

export async function getAccountAddresses(): Promise<ShippingAddress[]> {
  const response = await authApi.get<ShippingAddress[]>(
    "/api/shippings/addresses",
  );
  return response.data;
}

export async function createAccountAddress(
  input: ShippingAddressInput,
): Promise<ShippingAddress> {
  const response = await authApi.post<ShippingAddress>(
    "/api/shippings/addresses",
    input,
    jsonConfig,
  );
  return response.data;
}

export async function updateAccountAddress(
  addressId: string,
  input: ShippingAddressInput,
): Promise<ShippingAddress> {
  const response = await authApi.patch<ShippingAddress>(
    `/api/shippings/addresses/${addressId}`,
    input,
    jsonConfig,
  );
  return response.data;
}

export async function deleteAccountAddress(addressId: string): Promise<void> {
  await authApi.delete(`/api/shippings/addresses/${addressId}`);
}

export async function changeAccountPassword(
  oldPassword: string,
  newPassword: string,
): Promise<MessageResponse> {
  const response = await authApi.post<MessageResponse>(
    "/api/account/change-password",
    { old_password: oldPassword, new_password: newPassword },
    jsonConfig,
  );
  return response.data;
}

export async function sendVerificationEmail(): Promise<MessageResponse> {
  const response =
    await authApi.post<MessageResponse>("/api/account/send-verification-email");
  return response.data;
}

export async function verifyEmail(token: string): Promise<MessageResponse> {
  const response = await authApi.get<MessageResponse>("/api/account/verify-email", {
    params: { token },
  });
  return response.data;
}

export async function sendPasswordResetEmail(
  email: string,
): Promise<MessageResponse> {
  const response = await authApi.post<MessageResponse>(
    "/api/account/send-password-reset-email",
    { email },
    jsonConfig,
  );
  return response.data;
}

export async function verifyPasswordResetToken(
  token: string,
  newPassword: string,
): Promise<MessageResponse> {
  const response = await authApi.post<MessageResponse>(
    "/api/account/verify-password-reset-token",
    { token, new_password: newPassword },
    jsonConfig,
  );
  return response.data;
}

export async function checkoutOrder(
  input: CheckoutInput,
): Promise<AccountOrder> {
  const response = await authApi.post<AccountOrder>(
    "/api/orders/checkout",
    input,
    jsonConfig,
  );
  return response.data;
}

export async function reorderAccountOrder(
  orderId: string,
): Promise<ReorderResult> {
  const response = await authApi.post<ReorderResult>(
    `/api/orders/${orderId}/reorder`,
  );
  return response.data;
}

/** The API returns 404 when a customer has no payments yet; treat that as empty. */
export async function getPayments(): Promise<Payment[]> {
  try {
    const response = await authApi.get<Payment[]>("/api/payments/");
    return response.data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return [];
    throw error;
  }
}

/** The API returns 404 when an order has no payment row; treat that as null. */
export async function getPaymentByOrder(
  orderId: string,
): Promise<Payment | null> {
  try {
    const response = await authApi.get<Payment>(`/api/payments/${orderId}`);
    return response.data;
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 404) return null;
    throw error;
  }
}

export async function getShippingStatus(
  orderId: string,
): Promise<ShippingStatusRecord> {
  const response = await authApi.get<ShippingStatusRecord>(
    `/api/shippings/status/${orderId}`,
  );
  return response.data;
}
