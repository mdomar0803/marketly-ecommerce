/**
 * Shapes returned by the account-facing API routes.
 *
 * Mirrors `backend/app/api/schemas/user.py`, `shipping.py`, and `order.py`.
 */

export interface AccountUser {
  id: string;
  email: string;
  name: string;
  is_active: boolean;
  is_admin: boolean;
  is_verified: boolean;
}

export type OrderStatus = "pending" | "confirmed" | "cancelled";

export type ShippingStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface ShippingAddress {
  id: string;
  user_id: string;
  name: string;
  address_line1: string;
  address_line2: string | null;
  city: string;
  state: string;
  pin_code: string;
  country: string;
}

export interface ShippingAddressInput {
  name: string;
  address_line1: string;
  address_line2?: string | null;
  city: string;
  state: string;
  pin_code: string;
  country: string;
}

export interface ShippingStatusRecord {
  id: string;
  order_id: string;
  status: ShippingStatus;
  updated_at: string;
}

export interface OrderedProduct {
  title: string;
  description: string | null;
}

export interface OrderItem {
  id: string;
  product_id: string;
  quantity: number;
  price: number;
  product: OrderedProduct | null;
}

export interface AccountOrder {
  id: string;
  user_id: string;
  total_price: number;
  status: OrderStatus;
  created_at: string;
  shipping_address: ShippingAddress;
  shipping_status: ShippingStatusRecord | null;
  orderitems: OrderItem[];
}

export interface MessageResponse {
  message?: string;
  detail?: string;
  msg?: string;
}
