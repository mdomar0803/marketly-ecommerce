import type { AdminEndpoint } from "@/lib/types/admin";

export const adminEndpoints: AdminEndpoint[] = [
  {
    method: "POST",
    path: "/api/products/",
    label: "Create a product",
    group: "Products",
    adminOnly: true,
    note: "multipart/form-data with an image file",
  },
  {
    method: "PATCH",
    path: "/api/products/{product_id}",
    label: "Update a product",
    group: "Products",
    adminOnly: true,
    note: "partial update via multipart/form-data",
  },
  {
    method: "DELETE",
    path: "/api/products/{product_id}",
    label: "Delete a product",
    group: "Products",
    adminOnly: true,
  },
  {
    method: "POST",
    path: "/api/products/category",
    label: "Create a category",
    group: "Categories",
    adminOnly: true,
  },
  {
    method: "PATCH",
    path: "/api/products/category/{category_id}",
    label: "Rename a category",
    group: "Categories",
    adminOnly: true,
  },
  {
    method: "DELETE",
    path: "/api/products/category/{category_id}",
    label: "Delete a category",
    group: "Categories",
    adminOnly: true,
  },
  {
    method: "GET",
    path: "/api/admin/orders",
    label: "List all orders",
    group: "Orders",
    adminOnly: true,
    note: "filter by status, shipping status, date and search",
  },
  {
    method: "GET",
    path: "/api/admin/payments",
    label: "List all payments",
    group: "Payments",
    adminOnly: true,
  },
  {
    method: "GET",
    path: "/api/admin/users",
    label: "List all users",
    group: "Users",
    adminOnly: true,
  },
  {
    method: "PATCH",
    path: "/api/shippings/status/{order_id}",
    label: "Change shipping status",
    group: "Shipping",
    adminOnly: true,
  },
  {
    method: "GET",
    path: "/api/account/admin",
    label: "Verify admin access",
    group: "Account",
    adminOnly: true,
  },
];

export const adminEndpointGroups = [
  "Products",
  "Categories",
  "Orders",
  "Payments",
  "Users",
  "Shipping",
  "Account",
] as const;
