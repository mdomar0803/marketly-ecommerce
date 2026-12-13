# Tanimshut — Feature List & Phased Delivery Plan

This document derives the feature set from the backend API surface documented in
[`docs/api-list.md`](./api-list.md) and maps it against both the `backend/` and
`frontend/` implementations. Part 3 is a sequential **phase plan** — follow it top to
bottom and the project reaches a shippable, feature-complete state.

- **Status legend:** `Done` = shipped and wired · `Partial` = exists but incomplete / one
  side only · `Planned` = not built · `Blocked` = waiting on a dependency.
- **API refs** point at endpoints from `docs/api-list.md`.

> **Snapshot (current code).** Backend mock payments are implemented and verified:
> `order_service.checkout` builds one order from all cart items, `Payment.amount` is a
> float, the `order_items.order_id` unique constraint is gone (migration `9710720c7230`),
> mock succeeds by default, and Razorpay returns `501`. The storefront still cannot place
> an order because the checkout UI is not built (Phase 03).

---

## Part 1 — Feature Inventory

### 1. Storefront & Catalog

| ID | Feature | Status | API refs |
|----|---------|--------|----------|
| F1 | Home page: hero carousel, featured product grid, "Deals of the Day" | `Partial` | `GET /api/products/`, `GET /api/products/category` |
| F2 | Shop page: category sidebar, price-range filter, product grid | `Done` | `GET /api/products/search`, `GET /api/products/category` |
| F3 | Shop pagination (page numbers, prev/next, scroll to top) | `Done` | `GET /api/products/search` |
| F4 | Product detail page: gallery, price, stock, quantity, add-to-cart | `Done` | `GET /api/products/{slug}`, `GET /api/products/search` |
| F5 | Related products (same-category) on product detail | `Partial` | `GET /api/products/search` |
| F6 | Product card add-to-cart with added/error feedback | `Done` | `POST /api/carts/add` |
| F7 | Header search bar → title search on shop page | `Done` | `GET /api/products/search` (`title`) |
| F8 | "Load more" product pagination on home page | `Done` | `GET /api/products/search` |
| F9 | Global chrome: header, nav bar, mobile nav, footer, footer categories | `Done` | `GET /api/products/category` |
| F10 | Category tags link into filtered shop view | `Done` | `GET /api/products/category` |
| F11 | "Deals of the Day" populated from real products | `Planned` | `GET /api/products/search` |
| F12 | "Browse All Categories" desktop dropdown + mobile nav categories | `Planned` | `GET /api/products/category` |
| F13 | Product image resolution (`image_url` stored path → `/media/...` URL) | `Partial` | `/media/*` |
| F14 | Wishlist / save-for-later | `Planned` | *(no endpoint yet)* |

### 2. Authentication & Account

| ID | Feature | Status | API refs |
|----|---------|--------|----------|
| A1 | Register page + validation | `Done` | `POST /api/account/register` |
| A2 | Login page (form-urlencoded) | `Done` | `POST /api/account/login` |
| A3 | Session bootstrap (`/me`) with global auth context | `Done` | `GET /api/account/me` |
| A4 | Silent token refresh on 401 (axios interceptor, replay) | `Done` | `POST /api/account/refresh` |
| A5 | Logout (revoke refresh token + clear cookies) | `Done` | `POST /api/account/logout` |
| A6 | Account area shell, routing guard, breadcrumbs | `Done` | `GET /api/account/me` |
| A7 | Account overview: stats, recent orders, primary address, timeline | `Done` | `GET /api/orders/`, `GET /api/shippings/addresses` |
| A8 | Orders list: status filters, search, receipt sheet | `Done` | `GET /api/orders/` |
| A9 | Order detail sheet + delivery timeline | `Done` | `GET /api/orders/` |
| A10 | Cancel pending order (with confirm) | `Done` | `PATCH /api/orders/cancel/{order_id}` |
| A11 | Address book CRUD (create/edit/delete, default marker) | `Done` | `GET/POST/PATCH/DELETE /api/shippings/addresses` |
| A12 | Profile view: identity, verification status, send verification email | `Partial` | `GET /api/account/me`, `POST /api/account/send-verification-email` |
| A13 | Security view: change password + strength checklist | `Done` | `POST /api/account/change-password` |
| A14 | Email verification landing page (`?token=`) | `Planned` | `GET /api/account/verify-email` |
| A15 | Forgot-password request page | `Planned` | `POST /api/account/send-password-reset-email` |
| A16 | Reset-password page (consume token) | `Planned` | `POST /api/account/verify-password-reset-token` |
| A17 | Profile editing (name/email) | `Blocked` | *(no update endpoint)* |

### 3. Cart

| ID | Feature | Status | API refs |
|----|---------|--------|----------|
| C1 | Cart page: line items, quantity steppers, per-line remove | `Done` | `GET /api/carts/`, `PATCH increase/decrease`, `DELETE /api/carts/delete/{item_id}` |
| C2 | Mini-cart sheet in header with item badge | `Done` | `GET /api/carts/` |
| C3 | Optimistic quantity/remove/clear with rollback | `Done` | `GET /api/carts/`, cart mutations |
| C4 | Clear cart (confirmed, bulk delete) | `Done` | `DELETE /api/carts/delete/{item_id}` |
| C5 | Checkout / "Proceed to checkout" action | `Planned` | `POST /api/orders/checkout` (backend mock ready) |
| C6 | Cart stock guard (prevent adding past `stock_quantity`) | `Planned` | `GET /api/products/{slug}` |

> **Backend note:** `DELETE /api/carts/delete/{item_id}` is not user-scoped (IDOR) and
> `add_to_cart` can increment past available stock — both fixed in Phase 01.

### 4. Checkout, Orders & Payments

| ID | Feature | Status | API refs |
|----|---------|--------|----------|
| O1 | Checkout page: address picker, order summary, gateway choice | `Planned` | `POST /api/orders/checkout`, `GET /api/shippings/addresses` |
| O2 | Order confirmation / success view | `Planned` | `GET /api/orders/{order_id}` |
| O3 | Pay with mock gateway (`simulate_success`) | `Partial` (backend done) | `POST /api/orders/checkout` |
| O4 | Pay with Razorpay | `Blocked` | `POST /api/orders/checkout` (backend returns `501`) |
| P1 | Payment history in account | `Planned` | `GET /api/payments/` |
| P2 | Payment status per order | `Planned` | `GET /api/payments/{order_id}` |
| S1 | Read a single shipping status | `Planned` | `GET /api/shippings/status/{order_id}` |

### 5. Admin Console

| ID | Feature | Status | API refs |
|----|---------|--------|----------|
| AD1 | Admin shell: guard, sidebar, mobile sheet, non-admin screen | `Done` | `GET /api/account/admin` |
| AD2 | Overview: product/category stats, stock health, distribution | `Done` | `GET /api/products/`, `GET /api/products/category` |
| AD3 | Products manager: search, category filter, pagination | `Done` | `GET /api/products/search` |
| AD4 | Product create (multipart + image, categories) | `Done` | `POST /api/products/` |
| AD5 | Product edit | `Partial` | `PATCH /api/products/{product_id}` |
| AD6 | Product delete (confirm dialog) | `Done` | `DELETE /api/products/{product_id}` |
| AD7 | Categories manager: create + delete | `Done` | `GET/POST/DELETE /api/products/category` |
| AD8 | Shipping status manager | `Done` | `PATCH /api/shippings/status/{order_id}` |
| AD9 | Settings: admin access check + API surface map | `Done` | `GET /api/account/admin` |
| AD10 | Admin orders list / fulfilment board | `Blocked` | *(no admin orders list endpoint)* |
| AD11 | Admin payments overview | `Blocked` | *(no admin payments list endpoint)* |
| AD12 | Admin user management | `Planned` | *(no admin users endpoint)* |
| AD13 | Category rename/update | `Blocked` | *(no update endpoint)* |
| AD14 | Product image replacement on edit | `Blocked` | *(PATCH image handling broken)* |
| AD15 | Product category reassignment on edit | `Blocked` | *(PATCH `categories_ids` typed wrong)* |

### 6. Platform, Content & Shared UI

| ID | Feature | Status | API refs |
|----|---------|--------|----------|
| X1 | Light/dark/system theme, persisted, no-flash boot script | `Done` | — |
| X2 | Toast notifications infrastructure (`react-toastify`) | `Partial` | — |
| X3 | Static pages: About, Contact, FAQ, Privacy, Returns, Terms | `Done` | — |
| X4 | FAQ browser (search + category filter + accordion) | `Done` | — |
| X5 | Contact form | `Partial` | *(no backend messages route)* |
| X6 | Newsletter subscribe form | `Partial` | *(no backend endpoint)* |
| X7 | RTK Query catalog layer + axios session layer | `Done` | — |
| X8 | Error-message normalization (`getApiErrorMessage`) | `Done` | — |
| X9 | Accessible loading/empty/error states across pages | `Done` | — |
| X10 | SEO metadata, sitemap, robots | `Partial` | — |

---

## Part 2 — API Coverage Matrix

How much of the backend surface the frontend currently exercises.

| Endpoint | Frontend use |
|---|---|
| `POST /api/account/register` | ✅ Register form |
| `POST /api/account/login` | ✅ Login form |
| `GET /api/account/me` | ✅ Auth context / profile / admin |
| `POST /api/account/refresh` | ✅ Axios interceptor |
| `POST /api/account/send-verification-email` | ✅ Profile view |
| `GET /api/account/verify-email` | ❌ No page |
| `POST /api/account/change-password` | ✅ Security view |
| `POST /api/account/send-password-reset-email` | ❌ No page |
| `POST /api/account/verify-password-reset-token` | ❌ No page |
| `GET /api/account/admin` | ✅ Admin guard / settings |
| `POST /api/account/logout` | ✅ Auth context |
| `POST /api/products/category` | ✅ Admin categories |
| `GET /api/products/category` | ✅ Shop, footer, admin, nav |
| `DELETE /api/products/category/{id}` | ✅ Admin categories |
| `POST /api/products/` | ✅ Admin products |
| `GET /api/products/` | ✅ Home, admin overview |
| `GET /api/products/search` | ✅ Shop, admin products |
| `GET /api/products/{slug}` | ✅ Product detail |
| `PATCH /api/products/{id}` | ⚠️ Admin edit (categories/image blocked) |
| `DELETE /api/products/{id}` | ✅ Admin products |
| `GET /api/carts/` | ✅ Cart context |
| `POST /api/carts/add` | ✅ Product card / details |
| `PATCH /api/carts/increase/{product_id}` | ✅ Cart |
| `PATCH /api/carts/decrease/{product_id}` | ✅ Cart |
| `DELETE /api/carts/delete/{item_id}` | ✅ Cart |
| `POST /api/shippings/addresses` | ✅ Address book |
| `GET /api/shippings/addresses` | ✅ Address book / account overview |
| `GET /api/shippings/addresses/{id}` | ❌ (single fetch unused) |
| `PATCH /api/shippings/addresses/{id}` | ✅ Address book |
| `DELETE /api/shippings/addresses/{id}` | ✅ Address book |
| `GET /api/shippings/status/{order_id}` | ❌ (order payload carries status) |
| `PATCH /api/shippings/status/{order_id}` | ✅ Admin shipping |
| `POST /api/orders/checkout` | ❌ Disabled in UI (backend mock path ready) |
| `GET /api/orders/` | ✅ Account orders |
| `GET /api/orders/{id}` | ⚠️ Wrapper exists, unused |
| `PATCH /api/orders/cancel/{id}` | ✅ Order cancel |
| `GET /api/payments/` | ❌ Not surfaced |
| `GET /api/payments/{order_id}` | ❌ Not surfaced |
| `GET /` · `/media/*` | ✅ Static images (partial path handling) |

**Coverage:** 32 of 38 domain endpoints touched; 6 untouched (verify-email, both
password-reset routes, payment list/detail, order-by-id) plus 3 partially wired.

---

## Part 3 — Phased Delivery Plan

Work the phases in order; each builds on the previous. Every phase lists **backend** and
**frontend** work so both halves stay in sync, plus a goal and exit criteria.

| Phase | Focus | Key deliverables | Depends on |
|---|---|---|---|
| **01** | Security & correctness foundation | F13, X2, cart IDOR, product PATCH, cancel restock | — |
| **02** | Account recovery & email verification | A14, A15, A16, A12 | 01 |
| **03** | Checkout & order placement (mock) | C5, O1, O2, O3 | 01 |
| **04** | Payments & receipts in account | P1, P2, S1 | 03 |
| **05** | Admin fulfilment & catalog depth | AD10, AD11, AD13, AD14, AD15 | 01, 03 |
| **06** | Storefront completeness & content | F11, F12, C6, X5, X6, F5 | 01 |
| **07** | Order lifecycle & notifications | restock, status emails, reorder | 03, 05 |
| **08** | Hardening, a11y, performance & launch | X10, perf, a11y, docs | 01–07 |

> **Definition of Done (every phase):** backend endpoints enforce auth/ownership;
> the frontend path is reachable from the UI; loading/empty/error states exist; `npm run
> lint` is clean; the flow is verified by running both servers manually. **No automated
> tests** — see the No Testing Policy in `AGENTS.md`.

---

### Phase 01 — Security & Correctness Foundation

**Objective:** eliminate the known security holes and correctness bugs so later phases
build on solid ground.

**Backend**
- `app/services/cart.py` + `app/api/routers/cart.py`: scope `delete_cart_item` by the
  authenticated `user.id` (fix the IDOR).
- `app/services/cart.py`: in `add_to_cart`, when the item already exists check
  `product.stock_quantity < (item.quantity + data.quantity)` before incrementing.
- `app/services/product.py`: `create_product` calls `save_upload_file(None, ...)` when no
  image is sent → raise a clear `400` (image required) instead of crashing.
- `app/api/schemas/product.py`: `ProductUpdate.categories_ids: list[uuid.UUID] | None`.
- `app/services/product.py`: fix `update_product_by_id` typo `exclude={"category_id"}` →
  `exclude={"categories_ids"}` so the field isn't `setattr`'d onto the model.
- `app/api/routers/product.py`: bind the PATCH image with `File(None)`, not `Form(None)`.
- `app/services/order.py`: `cancel_order` must restore stock for each order item.
- `app/api/routers/user.py`: make the cookie `secure` flag configurable (dev runs on HTTP).
- `app/services/user.py`: `password_reset_email_send` should return a generic success even
  for unknown emails (avoid user enumeration).

**Frontend**
- Extract `getMediaUrl` (today in `lib/admin-api.ts`) into `lib/media.ts` and use it in
  `components/product/product-card.tsx`, `product-details.tsx`, `related-products.tsx`,
  and `home/deals-section.tsx` (F13).
- Mount `<ToastContainer />` + `react-toastify/dist/ReactToastify.css` in `app/layout.tsx`
  (X2).
- `package.json`: declare `zod` and `@radix-ui/react-slot`; fix the `--font-heading` /
  `--font-sans` tokens in `app/globals.css`.
- Decide on `redux/api/baseQuery.ts` — wire `baseQueryWithReauth` into the RTK slices or
  delete it.

**Exit criteria:** cart delete is user-scoped; adding past stock is rejected; product PATCH
accepts `category_ids` and a `File` image; cancelling restocks; storefront product images
render; toasts work; `npm run lint` clean.

---

### Phase 02 — Account Recovery & Email Verification

**Objective:** complete the auth-adjacent flows the backend already supports.

**Backend**
- Add `FRONTEND_BASE_URL` to `app/config.py`.
- `app/services/user.py`: build verification/reset links against the **frontend** routes
  (`{FRONTEND_BASE_URL}/verify-email?token=…`, `/reset-password?token=…`) instead of the
  hardcoded `http://localhost:8000/account/...` links.
- *(Optional)* make reset/verify tokens single-use (store a used flag or `jti`).

**Frontend**
- `lib/account-api.ts`: add `sendPasswordResetEmail`, `verifyPasswordResetToken`,
  `verifyEmail`.
- `app/(auth)/forgot-password/page.tsx` → request flow (A15).
- `app/(auth)/reset-password/page.tsx` → reads `?token=`, submits new password (A16).
- `app/verify-email/page.tsx` → reads `?token=` and calls `GET /api/account/verify-email`
  (A14), with success/error states.
- Wire the login form's "Forgot password?" link; show an "email unverified" banner with a
  resend action on the account header (A12).

**Exit criteria:** a user can request a reset, open the (console) link, and set a new
password; verification links resolve in-app and flip `is_verified`.

---

### Phase 03 — Checkout & Order Placement (Mock Payments)

**Objective:** make "Proceed to checkout" real and place a mock-paid order end to end.
*(Backend is already implemented and verified — the work here is the checkout UI.)*

**Backend** — done, keep verified:
- Mock checkout builds one order from all cart items, computes the total, validates the
  optional client `amount`, decrements stock, clears the cart, and rolls back on failure.
- Razorpay returns `501`.

**Frontend**
- `lib/account-api.ts`: add `checkoutOrder(payload)` → `POST /api/orders/checkout`.
- `app/checkout/page.tsx` + `components/checkout/checkout-view.tsx`: saved-address picker,
  line-item summary, order total, gateway selector (mock), place-order button.
- `components/cart/cart-view.tsx`: enable "Proceed to checkout" → `/checkout` (guard: signed
  in + has an address + cart non-empty).
- Confirmation view (O2): show the created order via `GET /api/orders/{order_id}`, then
  refresh/clear the cart (`cart-context.refreshCart`).
- `lib/types/account.ts`: add the `Payment`/checkout response shapes.

**Exit criteria:** a signed-in user with a saved address places a mock order; the order and
payment appear under Account → Orders; cart is emptied; a forced failure shows a friendly
error and leaves the cart intact.

---

### Phase 04 — Payments & Receipts in Account

**Objective:** surface payment state to customers.

**Backend**
- *(Optional)* include a `payment` sub-object in `OrderOut` so the orders list can show
  method/status without a second call.

**Frontend**
- `lib/account-api.ts`: `getPayments()` (`GET /api/payments/`) and
  `getPaymentByOrder(orderId)` (`GET /api/payments/{order_id}`).
- `components/account/payments-view.tsx` + `app/account/payments/page.tsx`; add a
  "Payments" item to the account nav (`account-shell.tsx`).
- `components/account/order-detail-sheet.tsx`: show payment method, status, and mock
  reference ids.
- `lib/types/account.ts`: add `Payment`; wire `S1` (`GET /api/shippings/status/{order_id}`)
  into the order tracking refresh.

**Exit criteria:** each paid order shows its payment; the account has a payments history
scoped to the signed-in user.

---

### Phase 05 — Admin Fulfilment & Catalog Depth

**Objective:** turn the admin console into a fulfilment tool and finish product editing.

**Backend**
- Admin routers (all `require_admin`):
  - `GET /api/admin/orders` — all orders with filters (status, date) + pagination.
  - `GET /api/admin/payments` — all payments (AD11).
  - `GET /api/admin/users` — user list (AD12, optional).
  - `PATCH /api/products/category/{category_id}` — rename/update (AD13).
- Keep the `router → schema → service → model` split; add admin schemas.

**Frontend**
- `lib/admin-api.ts` + `lib/admin-endpoints.ts`: wire the new endpoints.
- `components/admin/orders-manager.tsx` + `app/admin/orders/page.tsx`: fulfilment board
  with status updates (reuses `PATCH /api/shippings/status/{order_id}`) (AD10).
- `components/admin/payments-manager.tsx` + `app/admin/payments/page.tsx` (AD11).
- `components/admin/shipping-manager.tsx`: pick orders from the new list instead of pasting
  a raw UUID.
- `components/admin/product-form-sheet.tsx`: enable category reassignment and image
  replacement (enabled by the Phase 01 PATCH fixes) (AD14, AD15).

**Exit criteria:** admins can browse and fulfil orders, view payments, and fully edit a
product (categories + image) without API errors.

---

### Phase 06 — Storefront Completeness & Content

**Objective:** remove every placeholder surface and persist the marketing forms.

**Backend**
- `POST /api/contact` — contact messages (table + schema + service + migration).
- `POST /api/newsletter` — subscribe endpoint (table + schema + service + migration).
  (Drop the newsletter task if it is out of scope.)

**Frontend**
- `components/home/deals-section.tsx`: fetch real products (server component) (F11).
- `components/layout/nav-bar.tsx` + `mobile-nav.tsx`: restore the category dropdown/menu
  from `GET /api/products/category` (F12).
- `components/product/product-card.tsx` / `product-details.tsx`: cap add-to-cart at
  available stock (C6).
- `components/product/related-products.tsx`: refine the related-products query (F5).
- `components/contact/contact-form.tsx` and `layout/newsletter-form.tsx`: post to the new
  endpoints with success/error feedback (X5, X6).

**Exit criteria:** no placeholder sections remain; contact and newsletter submissions
persist; product cards respect stock.

---

### Phase 07 — Order Lifecycle & Notifications

**Objective:** make the order lifecycle consistent and notify users of changes.

**Backend**
- Validate shipping-status transitions (e.g. pending → processing → shipped → delivered,
  with cancel allowed only from pending).
- *(If a mailer is configured)* send an email when an order is placed and when the shipping
  status changes; reference the same `FRONTEND_BASE_URL`.
- *(Optional)* `POST /api/orders/{id}/reorder` to copy a past order's items back to the cart.

**Frontend**
- Order tracking auto-refresh / manual re-poll on the account orders page.
- Reorder and receipt/invoice (printable) actions in `order-detail-sheet.tsx`.
- *(Optional)* Wishlist (F14) if a backend endpoint is added.

**Exit criteria:** status changes follow valid transitions; users are notified (or see
updated status) without a manual reload; reorder copies items correctly.

---

### Phase 08 — Hardening, Accessibility, Performance & Launch

**Objective:** production readiness.

**Backend**
- Review cookie `secure`/`samesite` for the deployment target, CORS origins, and rate
  limiting; document `.env` keys.
- Add consistent error handling and logging; verify media serving behind the API origin.

**Frontend**
- SEO: per-route metadata audit, `app/sitemap.ts`, `app/robots.ts` (X10).
- Accessibility: focus order, labels, color contrast, keyboard nav on sheets/dialogs.
- Performance: `next/image` sizing, route-level `loading.tsx`, RTK cache lifetimes.
- Robustness: error boundaries; consistent empty/error states.
- Docs: expand `README`/`AGENTS.md` run instructions and known caveats.

**Exit criteria:** Lighthouse/axe pass; no known a11y blockers; build + boot succeed from a
clean checkout against documented env vars.

---

## Part 4 — Backlog (Post-Launch / Optional)

- Wishlist / save-for-later (F14) — needs a backend endpoint.
- Product reviews & ratings.
- Coupons / promotional pricing.
- Search autocomplete / suggestions.
- Multi-currency and locale switching.
- Profile editing once an account-update endpoint exists (A17).
- Razorpay / real payment gateway (O4) once mock has proven the flow.

---

## Part 5 — Backend Constraints & Risks

Carried from the API review; each is resolved by the phase noted.

| Constraint | Phase | Impacted features |
|---|---|---|
| Cart delete not user-scoped (IDOR) | 01 | C1, C4 |
| `add_to_cart` can exceed stock | 01 | C6 |
| `create_product` uploads even with no file (crashes) | 01 | AD4 |
| `ProductUpdate.categories_ids` typed `list[int]`; PATCH image as `Form` | 01 | AD5, AD14, AD15 |
| `cancel_order` does not restock | 01 | A10 |
| Cookies `secure=True` on plain-HTTP dev | 01 | A2–A5 |
| Password-reset endpoint leaks account existence (404) | 01 | A15 |
| Email links point at backend URLs, not the frontend | 02 | A12, A14–A16 |
| Frontend checkout page/button not built (backend mock checkout ready) | 03 | C5, O1, O3 |
| No admin list endpoints for orders/payments/users | 05 | AD10–AD12 |
| No category update endpoint | 05 | AD13 |
| Razorpay branch unimplemented (returns `501`) | backlog | O4 |
| Email features only print links (no mail provider) | 02/07 | A12, A14–A16, notifications |
| Product images stored as filesystem paths, not URLs | 01 | F13 |
| No tests/CI by policy | all | verify manually |
