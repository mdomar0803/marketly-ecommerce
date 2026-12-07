import type { AccountOrder, Payment } from "@/lib/types/account";

export type ShippingStatus =
  | "pending"
  | "processing"
  | "shipped"
  | "delivered"
  | "cancelled";

export interface ShippingStatusRecord {
  id: string;
  order_id: string;
  status: ShippingStatus;
  updated_at: string;
}

export interface AdminAccessResponse {
  message: string;
}

/** An order as returned by `GET /api/admin/orders`, enriched with buyer info. */
export interface AdminOrder extends AccountOrder {
  user_name: string;
  user_email: string;
  payment: Payment | null;
}

export interface PaginatedAdminOrders {
  total: number;
  page: number;
  limit: number;
  items: AdminOrder[];
}

/** A payment row from `GET /api/admin/payments`, enriched with buyer info. */
export interface AdminPayment extends Payment {
  user_name: string;
  user_email: string;
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  is_active: boolean;
  is_admin: boolean;
  is_verified: boolean;
  created_at: string;
}

export interface PaginatedAdminUsers {
  total: number;
  page: number;
  limit: number;
  items: AdminUser[];
}

export interface AdminEndpoint {
  method: "GET" | "POST" | "PATCH" | "DELETE";
  path: string;
  label: string;
  group:
    | "Products"
    | "Categories"
    | "Orders"
    | "Payments"
    | "Users"
    | "Shipping"
    | "Account";
  adminOnly: boolean;
  note?: string;
}