# Tanimshut API List

All routes are mounted under the `/api` prefix by `backend/app/api/routes.py`.
Base URL in local development: `http://localhost:8000` (interactive docs at `/docs`).

**Legend**

- **Auth** — `None` (public), `User` (`get_current_user`, reads the `access_token` HTTP-only cookie), or `Admin` (`require_admin`).
- Request bodies are JSON unless marked otherwise.
- `*Out` response schemas are serialized with `from_attributes`.

---

## Home — `/api/home`

Router: `backend/app/api/routers/home.py`

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| `GET` | `/api/home` | None | — | `HomePageOut` |

`HomePageOut` aggregates the storefront home page in one request:

- `featured_categories: HomeCategoryOut[]` — counts and a representative image per category, most populated first
- `popular_products: ProductOut[]` — featured products, filled with best sellers
- `daily_best_sells: ProductOut[]` — ordered by `sold_count`
- `deals_of_the_day: ProductOut[]` — products with `original_price > price`, biggest discount first (falls back to newest)
- `top_selling`, `trending_products`, `recently_added`, `top_rated: ProductOut[]`

**Schemas**

- `HomeCategoryOut` — `id: UUID`, `name`, `slug`, `product_count: int`, `image_url: str | None`
- `HomePageOut` — the lists above

---

## Account — `/api/account`

Router: `backend/app/api/routers/user.py`

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| `POST` | `/api/account/register` | None | JSON `{ email, name, password }` | `UserOut` |
| `POST` | `/api/account/login` | None | form-urlencoded `username`, `password` | `{ "message": "Login successful" }` + sets `access_token` & `refresh_token` cookies |
| `GET` | `/api/account/me` | User | — | `UserOut` |
| `POST` | `/api/account/refresh` | None (needs `refresh_token` cookie) | — | `{ "message": "Token refreshed successfully" }` + rotates both cookies |
| `POST` | `/api/account/send-verification-email` | User | — | verification message (prints link only) |
| `GET` | `/api/account/verify-email` | None | query `token` | verification result |
| `POST` | `/api/account/change-password` | User | JSON `{ old_password, new_password }` | `{ "message": "Password changed successfully" }` |
| `POST` | `/api/account/send-password-reset-email` | None | JSON `{ email }` | reset message (prints link only) |
| `POST` | `/api/account/verify-password-reset-token` | None | JSON `{ token, new_password }` | password reset result |
| `GET` | `/api/account/admin` | Admin | — | `{ "message": "Welcome Admin <email>" }` |
| `POST` | `/api/account/logout` | User | — | `{ "detail": "Logged out successfully" }` + clears cookies, revokes refresh token |

**Schemas**

- `UserCreate` — `email: EmailStr`, `name: str`, `password: str`
- `UserOut` — `id: UUID`, `email`, `name`, `is_active`, `is_admin`, `is_verified`
- `PasswordChangeRequest` — `old_password: str`, `new_password: str` (min 8, mixed case, ≥1 digit)
- `PasswordResetEmailRequest` — `email: EmailStr`
- `PasswordResetRequest` — `token: str`, `new_password: str` (same strength rules)

---

## Products & Categories — `/api/products`

Router: `backend/app/api/routers/product.py`

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| `POST` | `/api/products/category` | Admin | JSON `{ name }` | `CategoryOut` |
| `GET` | `/api/products/category` | None | — | `CategoryOut[]` |
| `DELETE` | `/api/products/category/{category_id}` | Admin | — | `204 No Content` |
| `POST` | `/api/products/` | Admin | multipart form (below) | `ProductOut` |
| `GET` | `/api/products/` | None | query `categories` (repeatable), `limit`, `page` | `PaginatedProductOut` |
| `GET` | `/api/products/search` | None | query `categories`, `title`, `description`, `min_price`, `max_price`, `limit`, `page` | `PaginatedProductOut` |
| `GET` | `/api/products/{slug}` | None | path `slug` | `ProductOut` |
| `PATCH` | `/api/products/{product_id}` | Admin | multipart form (below) | `ProductOut` |
| `DELETE` | `/api/products/{product_id}` | Admin | — | `204 No Content` |

**Query parameters for `GET /` and `/search`**

- `categories`: `list[str] | None` (repeatable)
- `title`, `description`: `str | None` (`/search` only)
- `min_price`, `max_price`: `float | None` (`/search` only)
- `limit`: `int` — default `5`, min `1`, max `100`
- `page`: `int` — default `1`, min `1`

**`POST /` multipart form**

- `title: str` (required)
- `description: str | None`
- `brand: str | None`
- `price: float` (required, `> 0`)
- `original_price: float | None` (compare-at price, `> 0`)
- `stock_quantity: int` (required, `>= 0`)
- `rating: float` (default `0`, `0–5`)
- `review_count: int` (default `0`, `>= 0`)
- `sold_count: int` (default `0`, `>= 0`)
- `is_featured: bool` (default `false`)
- `is_trending: bool` (default `false`)
- `category_ids: UUID[]`
- `image_url: UploadFile | None`

**`PATCH /{product_id}` multipart form** (all optional)

- `title`, `description`, `brand`, `price`, `original_price`, `stock_quantity`,
  `rating`, `review_count`, `sold_count`, `is_featured`, `is_trending`,
  `category_ids`, `image_url`

**Schemas**

- `CategoryCreate` — `name: str`
- `CategoryOut` — `id: UUID`, `name: str`, `slug: str`
- `ProductCreate` — `title`, `description`, `brand`, `price`, `original_price`, `stock_quantity`, `rating`, `review_count`, `sold_count`, `is_featured`, `is_trending`, `category_ids: UUID[] | None`
- `ProductOut` — `id`, `title`, `description`, `slug`, `brand`, `price`, `original_price`, `stock_quantity`, `rating`, `review_count`, `sold_count`, `is_featured`, `is_trending`, `categories: CategoryOut[]`, `image_url: str | None`
- `ProductUpdate` — `title`, `description`, `price`, `stock_quantity`, `image_url`, `categories_ids` *(typed `list[int]` — see gotcha below)*
- `PaginatedProductOut` — `total: int`, `page: int`, `limit: int`, `items: ProductOut[]`

> **Gotcha:** `ProductUpdate.categories_ids` is typed `list[int]` although category ids are UUIDs, and the router binds the image via `Form` instead of `File`; updating categories currently returns `422`.

---

## Cart — `/api/carts`

Router: `backend/app/api/routers/cart.py`

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| `GET` | `/api/carts/` | User | — | `CartSummary` |
| `POST` | `/api/carts/add` | User | JSON `{ product_id, quantity, price? }` | `CartItemOut` |
| `PATCH` | `/api/carts/increase/{product_id}` | User | — | `CartItemOut \| dict` |
| `PATCH` | `/api/carts/decrease/{product_id}` | User | — | `CartItemOut \| dict` |
| `DELETE` | `/api/carts/delete/{item_id}` | User | — | `204 No Content` |

**Schemas**

- `CartItemCreate` — `product_id: UUID`, `quantity: int`, `price: float | None`
- `CartItemOut` — `id`, `user_id`, `product_id`, `product_title`, `quantity`, `price`, `total`
- `CartSummary` — `items: CartItemOut[]`, `total_quantity: int`, `total_price: float`

> **Gotcha:** `DELETE /delete/{item_id}` deletes by id alone and is **not** user-scoped (IDOR). Increase/decrease adjust quantity by ±1 and delete the item when it reaches zero.

---

## Shipping — `/api/shippings`

Router: `backend/app/api/routers/shipping.py`

### Addresses (user-scoped)

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| `POST` | `/api/shippings/addresses` | User | JSON `ShippingAddressCreate` | `ShippingAddressOut` |
| `GET` | `/api/shippings/addresses` | User | — | `ShippingAddressOut[]` |
| `GET` | `/api/shippings/addresses/{address_id}` | User | — | `ShippingAddressOut` |
| `PATCH` | `/api/shippings/addresses/{address_id}` | User | JSON `ShippingAddressUpdate` | `ShippingAddressOut` |
| `DELETE` | `/api/shippings/addresses/{address_id}` | User | — | delete result |

### Status

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| `GET` | `/api/shippings/status/{order_id}` | User | — | `ShippingStatusOut` |
| `PATCH` | `/api/shippings/status/{order_id}` | Admin | JSON `{ status }` | `ShippingStatusOut` |

**Schemas**

- `ShippingAddressCreate` — `name`, `address_line1`, `address_line2?`, `city`, `state`, `pin_code`, `country`
- `ShippingAddressUpdate` — same fields, all optional
- `ShippingAddressOut` — above + `id: UUID`, `user_id: UUID`
- `ShippingStatusOut` — `id: UUID`, `order_id: UUID`, `status: ShippingStatusEnum`, `updated_at: datetime`
- `ShippingStatusUpdate` — `status: ShippingStatusEnum`

---

## Orders — `/api/orders`

Router: `backend/app/api/routers/order.py`

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| `POST` | `/api/orders/checkout` | User | JSON `PaymentCreate` | `OrderOut` |
| `GET` | `/api/orders/` | User | — | `OrderOut[]` |
| `GET` | `/api/orders/{order_id}` | User | — | `OrderOut` |
| `PATCH` | `/api/orders/cancel/{order_id}` | User | — | `OrderOut` |

**Schemas**

- `OrderOut` — `id`, `user_id`, `total_price: float`, `status: str`, `created_at: datetime`, `shipping_address: ShippingAddressOut`, `shipping_status?: ShippingStatusOut`, `orderitems: OrderItemOut[]`
- `OrderItemOut` — `id`, `product_id`, `quantity`, `price`, `product: OrderedProductInfo | None`
- `OrderedProductInfo` — `title`, `description`

> **Gotcha:** checkout is wired for the **mock** gateway only. It builds a single order from all cart items, computes the total from the cart (the optional `PaymentCreate.amount` must match if supplied), decrements stock, and clears the cart in one transaction. Razorpay returns `501`. Cancel is only allowed while the shipping status is `pending`.

---

## Payments — `/api/payments`

Router: `backend/app/api/routers/payment.py`

| Method | Path | Auth | Request | Response |
|---|---|---|---|---|
| `GET` | `/api/payments/` | User | — | `PaymentOut[]` |
| `GET` | `/api/payments/{order_id}` | User | — | `PaymentOut` |

**Schemas**

- `PaymentCreate` — `amount: float | None` (optional; the server uses the cart total and validates if supplied), `shipping_address_id: UUID`, `gateway: "mock" | "razorpay"` (default `mock`), `simulate_success: bool | None` (mock only; defaults to success, set `false` to force a decline)
- `PaymentOut` — `id`, `order_id`, `amount: float`, `status: str`, `is_paid: bool`, `payment_gateway: PaymentGateway`

> **Gotcha:** the mock gateway succeeds by default and returns synthetic `MOCK-OD-*` / `MOCK-PY-*` / `MOCK-SI-*` ids. The `razorpay` branch is not implemented and returns `501 Not Implemented`.

---

## Root & Static

| Method | Path | Auth | Response |
|---|---|---|---|
| `GET` | `/` | None | `{ "message": "Welcome to the Tanimshut E-Commerce API" }` |
| `GET` | `/media/*` | None | Static file mount serving `backend/media/` (product images) |

---

## Summary

| Domain | Prefix | Endpoints |
|---|---|---|
| Home | `/api/home` | 1 |
| Account | `/api/account` | 11 |
| Products & Categories | `/api/products` | 9 |
| Cart | `/api/carts` | 5 |
| Shipping | `/api/shippings` | 7 |
| Orders | `/api/orders` | 4 |
| Payments | `/api/payments` | 2 |
| **Total** | | **39** (+ root and `/media`) |
