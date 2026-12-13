# AGENTS.md — Tanimshut E-Commerce

Guidance for AI agents working in this repository. Read this before making changes.

## Project Overview

Tanimshut is a full-stack e-commerce platform with two independent packages:

| Directory | Stack | Purpose |
|---|---|---|
| `backend/` | FastAPI, SQLModel, PostgreSQL (asyncpg), Alembic | REST API, auth, business logic |
| `frontend/` | Next.js 16 (App Router), React 19, TypeScript, Tailwind v4, Redux Toolkit + RTK Query | Storefront, customer account, and admin console UI |

There is no root `package.json`, no monorepo tooling, and no shared workspace. Each side is installed, run, and built independently. There are currently **no automated tests** in either package.

Two git-ignored reference docs sit in `docs/`:
`docs/api-list.md` (every endpoint) and `docs/features.md` (feature inventory + a sequenced
**Phase 01–08** delivery plan). Consult them before starting non-trivial work; the phase plan
is the roadmap for finishing the project.

**No Testing Policy.** This project intentionally has no automated tests. Do not write, add, or introduce test files, test frameworks, test runners, or test-related tooling — no Jest, Vitest, React Testing Library, Playwright, Pytest, or equivalent, and no `test`/`e2e` scripts in `package.json`. Verify work by running the app manually and checking the result, as described in "Before You Finish". If a task seems to call for new test infrastructure, do not add it; mention the gap in your summary instead and let the user decide.

## Repository Layout

```
AGENTS.md                    # this file (untracked at time of writing)
docs/                        # git-ignored reference docs: api-list.md, features.md
backend/
  app/
    main.py                  # FastAPI app, CORS, /media static mount
    config.py                # pydantic-settings (db_settings, security_settings) — reads ./.env
    utils.py                 # bcrypt hashing, JWT encode/decode, refresh tokens, upload + slug + mock-id helpers
    api/
      routes.py              # master_router (prefix /api), mounts all domain routers
      dependencies.py        # get_current_user, require_admin
      routers/               # user, product, cart, shipping, order, payment
      schemas/               # Pydantic request/response models per domain
    services/                # business logic; one class per domain + module-level singleton
    database/
      models.py              # SQLModel tables and relationships
      session.py             # async engine, AsyncSessionLocal, SessionDep
  alembic/                   # migrations; env.py imports every model
  media/images/              # uploaded product images (served at /media; some files are git-tracked)
  requirements.txt
  .env                       # local secrets — never commit or read values into responses

frontend/
  src/
    app/                     # App Router pages
      layout.tsx, page.tsx
      (auth)/login/page.tsx, (auth)/register/page.tsx
      account/               # layout, overview, orders, addresses, profile, security
      admin/                 # layout, overview, products, categories, shipping, settings
      cart/page.tsx
      shop/page.tsx
      products/[slug]/page.tsx
      about-us, contact-us, faq, privacy, returns, terms   # static content pages
    components/
      ui/                    # shadcn/ui primitives ("base-nova" style) — treat as vendor code
      account/               # account shell, overview, orders, order sheet, timeline,
                             # addresses, profile, security, shared dashboard UI
      admin/                 # admin-shell, overview, products-manager, product-form-sheet,
                             # categories-manager, shipping-manager, settings-panel,
                             # confirm-dialog, product-thumb, shared admin UI (ui.tsx)
      cart/                  # cart-view (full /cart page: line items, steppers, summary)
      layout/                # header, nav-bar, mobile-nav, search-bar, user-dropdown,
                             # cart-sheet (mini-cart), theme-toggle, footer, footer-categories,
                             # newsletter-form, app-shell
      home/                  # featured-categories, promo-banners, popular-products,
                             # daily-best-sells, deals-of-the-day, product-highlights,
                             # home-benefits (legacy: hero-carousel, deals-section)
      product/               # products, product-tabs, product-card, product-details,
                             # add-to-cart-button, rating, product-image, related-products,
                             # load-more-products, skeletons, no-products
      shop/                  # shop-products, shop-sidebar, categories-sidebar, price-range-filter
      auth/                  # login-form, register-form
      about/, contact/, faq/, legal/   # static content sections
    context/
      auth-context.tsx       # session state (user, login, logout, fetchUser)
      cart-context.tsx       # cart state + optimistic mutations; only loads when signed in
      theme-context.tsx      # light/dark/system theme, persisted to localStorage
    redux/
      store.ts, provider.tsx, hooks.ts
      api/baseQuery.ts       # shared fetchBaseQuery: absolute API URL on the server, same-origin (/api proxy) in the browser
      features/productFilterSlice.ts
      services/productApi.ts, categoryApi.ts, homeApi.ts
    lib/
      axios.ts               # auth axios instance, withCredentials, 401 refresh interceptor
      account-api.ts, cart-api.ts, admin-api.ts   # session-bearing endpoint wrappers (axios)
      admin-endpoints.ts     # static map of admin routes shown in the settings console
      use-account-data.ts    # hooks for account orders + addresses
      order-status.ts        # order lifecycle helpers (status meta, cancellable, tracking)
      api-error.ts           # getApiErrorMessage() for axios/fetch errors
      format.ts              # formatCurrency, formatDateTime, initials, ...
      utils.ts               # cn() = twMerge(clsx(...))
      types/                 # product.ts, category.ts, cart.ts, account.ts, admin.ts, nav-links.ts
```

There are no test directories, test files, or test scripts anywhere in this tree — this is intentional. Do not create them.


## Environment Variables

Backend (`backend/.env`, read by `app/config.py`; see `backend/.env.example`): `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME`, `JWT_SECRET`, `JWT_ALGORITHM`, `JWT_ACCESS_TOKEN_TIME_MIN`, `JWT_REFRESH_TOKEN_TIME_DAY`, `EMAIL_VERIFICATION_TOKEN_TIME_HOUR`, `EMAIL_PASSWORD_RESET_TOKEN_HOUR`, `COOKIE_SECURE`, `COOKIE_SAMESITE`, `FRONTEND_BASE_URL`, `CORS_ORIGINS`, `RATE_LIMIT_ENABLED`, `RATE_LIMIT_PER_MINUTE`.

Frontend (`frontend/.env`; see `frontend/.env.example`): `NEXT_PUBLIC_API_BASE_URL` (defaults to `http://localhost:8000`) and `NEXT_PUBLIC_SITE_URL` (defaults to `http://localhost:3000`, used for canonical URLs, `sitemap.ts` and `robots.ts`).

## Backend Conventions

**Layering is strict.** `router` → `schema` → `service` → `model`. Routers own HTTP concerns (status codes, `response_model`, dependency injection). Services own business rules and are the only place that queries the database for domain logic. Do not put query logic in routers.

**Services are classes with a module-level singleton instance.** Match this exactly:

```python
class ProductService:
    async def get_all_products(self, session: AsyncSession, ...):
        ...

product_service = ProductService()
```

Routers call `product_service.method(...)`, never `ProductService()`. Existing singletons: `user_service`, `product_service`, `cart_service`, `shipping_service`, `order_service`, `payment_service`.

**Database access.** Always use the injected `SessionDep`, never create a session manually. Use `sqlmodel.select()` for queries. Use `selectinload` for relationship loading — the codebase relies on it to avoid lazy-load errors on async sessions. Note several relationships (`Order.shipping_address`, `Order.shipping_status`, `OrderItem.product`) already use `lazy="selectin"`; `Order.orderitems` must still be eager-loaded explicitly.

```python
statement = (
    select(Order)
    .where(Order.user_id == user_id)
    .options(selectinload(Order.orderitems))
)
result = await session.execute(statement)
```

**Models.** UUID primary keys with `default_factory=uuid.uuid4`; timestamps via `get_now()` (UTC). Tables: `users`, `refresh_tokens`, `products`, `categories`, `product_category` (link), `cart_items`, `shipping_address`, `shipping_status`, `orders`, `order_items`, `payments`. Enums: `OrderStatus`, `PaymentStatus`, `PaymentGateway`, `ShippingStatusEnum`. **All money columns are `float`** (`Product.price`, `CartItem.price`, `Order.total_price`, `Payment.amount`). `OrderItem.order_id` is **not** unique (an order has many items).

**Auth.** `get_current_user` reads the `access_token` HTTP-only cookie, decodes the JWT (`sub` = user UUID), and loads the user. Protected routes use `Annotated[User, Depends(get_current_user)]`; admin-only routes use `Annotated[User, Depends(require_admin)]` (requires `is_admin`). Never accept a user id from the request body for ownership checks — always scope queries by `user.id` from the dependency.

**Auth tokens.** Access token in an HTTP-only cookie (1 day), refresh token in an HTTP-only cookie (7 days) backed by a `refresh_tokens` table row with a `revoked` flag. Rotation happens in `POST /api/account/refresh`; `POST /api/account/logout` revokes the stored refresh token and clears both cookies.

**Schema conventions.** Pydantic models inherit `Base` → `Create`/`Update` → `Out`. `*Out` schemas set `model_config = {"from_attributes": True}`. Paginated product responses use `PaginatedProductOut` (`total`, `page`, `limit`, `items`). Password change/reset schemas enforce min length + mixed case + at least one digit.

**Money and stock (checkout).** `order_service.checkout` loads the user's cart rows with `.with_for_update()`, validates stock and the price snapshot for **every** line (`400 Price mismatch` / `400 Insufficient stock`), and sums the total with `Decimal`, casting to `float` only when persisting. It builds **one** `Order` from all cart items (never per item), requires the shipping address to belong to the user, then creates the payment, marks the order `confirmed`, creates a `pending` shipping status, decrements stock, and deletes the cart rows — all in a single transaction that the service commits itself.

**Payments (mock only for now).** `PaymentCreate.amount` is an **optional `float`**: the cart total is authoritative, and a supplied amount must match it (within `0.01`). `payment_service.create_payment(session, data, user_id, order_id, amount)` owns only the payment row and **flushes without committing** — the caller (`order_service.checkout`) owns the transaction so a failed payment rolls back the whole checkout. The `mock` gateway succeeds by default; pass `simulate_success=False` to force a decline (returns `400 Payment Failed!`). The `razorpay` branch raises `501 Not Implemented`. Mock reference ids come from `generate_mock_ids()`, which returns a `(pg_order_id, pg_payment_id, pg_signature)` **tuple** of `MOCK-OD-…` / `MOCK-PY-…` / `MOCK-SI-…` strings.

**File uploads.** Product create/update are `multipart/form-data`, not JSON: `Form(...)` fields plus `image_url: UploadFile | None`. `save_upload_file` writes to `media/<sub_dir>/` and returns the filesystem path (e.g. `media\images\<uuid>.webp`), served at `/media/...`. The raw stored value is not a usable URL — see Known Gaps.

**Config.** All secrets and DB credentials come from `backend/.env` via `app/config.py`. Never hardcode values or read the `.env` contents into code, logs, or responses.

## Frontend Conventions

**Path alias.** `@/` maps to `frontend/src/`.

**Server vs client components.** Components using hooks, Redux, or browser APIs need `"use client"` at the top of the file. `context/auth-context.tsx`, `context/theme-context.tsx`, `redux/provider.tsx`, and all interactive components follow this. Server components that need data (`components/product/products.tsx`, `components/layout/footer-categories.tsx`, `components/shop/shop-sidebar.tsx`) create a per-request store via `makeStore()` and dispatch RTK Query endpoints directly.

**Provider tree.** `app/layout.tsx` nests `ThemeProvider` → `StoreProvider` → `AuthProvider` → `CartProvider` around an `AppShell` that receives the server-rendered `Header` and `Footer` as slots. `AppShell` (`components/layout/app-shell.tsx`, client) hides the storefront chrome on `/admin` routes. New global providers belong in this tree.

**Two distinct data-fetching paths — pick deliberately.**

1. **RTK Query** (`redux/services/*Api.ts`) for product/category reads. Endpoints are defined in the API slice, hooks are exported from the bottom of the file, and components call `useGetProductsQuery(...)`. Do not call `authApi` for these. The slices share `baseQuery` from `redux/api/baseQuery.ts`: on the server it targets the absolute `NEXT_PUBLIC_API_BASE_URL`, in the browser it stays relative so reads go through the `/api/*` proxy (same as axios) and never depend on the backend's CORS allow-list. Do not inline `fetchBaseQuery` with the API origin in a slice — client-side calls to the API origin fail in production when the deployed storefront origin is missing from `CORS_ORIGINS`.
2. **Axios** (`lib/axios.ts`) for auth and anything session-bearing. It uses a relative base URL so requests hit the storefront origin and are proxied to the API by the `/api/*` rewrite in `next.config.ts` — that keeps the HTTP-only auth cookies first-party (browsers drop them when the API is on another site). It sets `withCredentials: true`, sends form-urlencoded by default, and installs a response interceptor that, on a `401`, posts to `/api/account/refresh` and replays the original request once (`_retry` flag). Reuse this instance rather than creating new axios clients. Session-bearing wrappers live in `lib/account-api.ts`, `lib/cart-api.ts`, and `lib/admin-api.ts`.

**Auth context.** `useAuth()` exposes `{ user, setUser, isLoading, login, logout, fetchUser }`; `/api/account/me` is fetched on mount. The login form posts directly through `authApi` (form-urlencoded) and then calls `fetchUser()`; the context's `login()` helper posts JSON and is not used by the form, so do not reuse it against the form endpoint.

**Cart context.** `useCart()` exposes `{ cart, itemCount, isLoading, error, addItem, increaseItem, decreaseItem, removeItem, clearCart, refreshCart, clearError }`. It lives in `context/cart-context.tsx`, only fetches while a user is signed in, clears on logout, and wraps the axios wrappers in `lib/cart-api.ts`. Quantity/remove/clear mutations update optimistically and roll back on failure, then re-fetch from `GET /api/carts/`. `POST /api/carts/add` sends JSON, so it passes an explicit `Content-Type: application/json` (the shared axios instance defaults to form-urlencoded). The header `CartSheet` mini-cart, `ProductCard`, `ProductDetails`, and the `/cart` page all read from this one provider — keep them in sync through it rather than fetching the cart separately.

**Admin console.** `/admin` (`app/admin/`, `components/admin/`) is a self-contained dashboard that guards on `user.is_admin` and shows an "admin access required" screen otherwise. It reads catalog data through the same RTK Query slices and calls admin endpoints through axios (`lib/admin-api.ts`), listing its route map from `lib/admin-endpoints.ts`.

**Account area.** `/account` (`app/account/`, `components/account/`) is a guarded, breadcrumbed dashboard; order/address data comes from the `use-account-data.ts` hooks, which wrap `lib/account-api.ts`.

**Theme context.** `useTheme()` exposes `{ theme, resolvedTheme, setTheme, toggleTheme }` with `light | dark | system`, persisted under the `tanimshut-theme` localStorage key; it toggles the `dark` class on `<html>`. The `ThemeToggle` component lives in `components/layout/theme-toggle.tsx`.

**Base URL.** `process.env.NEXT_PUBLIC_API_BASE_URL` from `frontend/.env`, used by server components, server-side RTK Query dispatches, images and the `/api/*` proxy rewrite. Browser calls (axios and RTK Query) are relative and go through that rewrite, which keeps them same-origin and free of CORS/cookie restrictions.

**Component structure.** Feature components live in `src/components/<feature>/`. Shared UI primitives live in `src/components/ui/` — these are shadcn/ui files (base-nova style, mixing `@base-ui/react` and `@radix-ui/react-*`), treat them as vendor code and prefer composing them over modifying them.

**Styling.** Tailwind CSS v4 utilities only; no CSS modules, no inline style objects for layout. Theme tokens are CSS variables defined in `app/globals.css` under `:root` / `.dark` and mapped through `@theme inline` (`bg-primary`, `text-secondary`, `border-border`, `text-muted-foreground`, …). Merge conditional classes with `cn()` from `lib/utils.ts` in app code (some UI primitives import `cn` from the `cn` npm package). Buttons and other primitives take `variant` and `size` props defined via `cva` — use the existing variants rather than adding ad-hoc class strings.

**Icons.** `lucide-react` is the main icon set. `react-icons` is also installed and used in the footer for social icons.

**Forms.** `react-hook-form` + `@hookform/resolvers/zod`. Existing examples: `components/auth/login-form.tsx`, `register-form.tsx`, `components/account/addresses-view.tsx`, `security-view.tsx`, and `components/contact/contact-form.tsx` — match their structure (schema at top, inline field errors, server error banner, loading state).

**Toasts.** `react-toastify` is installed and used in `register-form.tsx`, but no `<ToastContainer />` is mounted yet. Add one in `app/layout.tsx` before relying on toasts.

**Filters and pagination.** Product filters live in the Redux `productFilterSlice` (categories, title, description, minPrice, maxPrice, limit, page). `setFilters` resets `page` to 1 unless the payload is page-only. Mutating filters must go through `setFilters`; do not keep parallel local filter state. `GET /api/products/search` is the endpoint behind the shop page.

**Images.** Product images are stored in `Product.image_url` and served from the backend `/media` mount. `next.config.ts` whitelists `localhost:8000`, `127.0.0.1:8000`, and several placeholder hosts for `next/image`. The API base URL must be reachable at build/render time for server components.

## API Surface

All routes are mounted under `/api` in `backend/app/api/routes.py`. The full list lives in `docs/api-list.md`.

| Prefix | Endpoint | Notes |
|---|---|---|
| `/api/home` | `GET /` | aggregated storefront home page payload (categories, popular, best sellers, deals, highlights) |
| `/api/account` | `POST /register` | JSON `{ email, name, password }` → `UserOut` |
| | `POST /login` | **form-urlencoded** `username` + `password` (OAuth2PasswordRequestForm); sets both cookies |
| | `GET /me` | current user |
| | `POST /refresh` | rotates access + refresh cookie from the refresh cookie |
| | `POST /logout` | revokes refresh token, clears cookies (requires auth) |
| | `POST /send-verification-email`, `GET /verify-email?token=` | prints link only, no mail provider |
| | `POST /change-password` | `{ old_password, new_password }` |
| | `POST /send-password-reset-email`, `POST /verify-password-reset-token` | prints link / consumes `{ token, new_password }` |
| | `GET /admin` | requires `require_admin` |
| `/api/products` | `POST /category`, `GET /category`, `DELETE /category/{id}` | create/delete are admin-only |
| | `POST /` | admin, multipart, image required |
| | `GET /` | paginated; `categories` (repeatable), `limit` default 5 max 100, `page` default 1 |
| | `GET /search` | `categories`, `title`, `description`, `min_price`, `max_price`, `limit`, `page` |
| | `GET /{slug}` | single product |
| | `PATCH /{id}`, `DELETE /{id}` | admin, multipart (title/price/stock, `category_ids`, optional `image_url`) / 204 |
| `/api/carts` | `GET /` | `CartSummary { items, total_quantity, total_price }` |
| | `POST /add` | `{ product_id, quantity }`; snapshots product price |
| | `PATCH /increase/{product_id}`, `PATCH /decrease/{product_id}` | delta ±1; deletes at zero |
| | `DELETE /delete/{item_id}` | 204 (user-scoped) |
| `/api/shippings` | `POST/GET /addresses`, `GET/PATCH/DELETE /addresses/{id}` | addresses are user-scoped |
| | `GET /status/{order_id}` | user-scoped |
| | `PATCH /status/{order_id}` | admin; `{ status }` |
| `/api/orders` | `POST /checkout` | `{ shipping_address_id, amount?: float, gateway?: "mock" \| "razorpay" (default mock), simulate_success? }`; mock only |
| | `GET /`, `GET /{id}`, `PATCH /cancel/{id}` | cancel only while shipping status is `pending` (no restock yet) |
| `/api/payments` | `GET /`, `GET /{order_id}` | user-scoped |

Product listing is paginated (`limit` default 5, max 100; `page` default 1). Filtering by category, title, description, and min/max price goes through `GET /api/products/search`.

## Running Locally

**Backend** (from `backend/`, venv lives at `backend/venv`):

```bash
source venv/Scripts/activate    # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # then fill in the values
alembic upgrade head
uvicorn app.main:app --reload
```

The API is served at `http://localhost:8000`; interactive docs at `/docs`. Run from `backend/` — both `./.env` loading and the `media/` static mount are relative to the working directory.

**Frontend** (from `frontend/`):

```bash
npm install
cp .env.example .env            # then fill in the values
npm run dev
```

Served at `http://localhost:3000`. `npm run lint` runs ESLint; `npm run build` runs the production build.

**Database.** PostgreSQL is required and must be running before the backend boots. Connection details live in `backend/.env`. Schema changes go through Alembic — always generate a migration rather than relying on `SQLModel.metadata.create_all`. `alembic/env.py` imports every model explicitly, so new models must be added to that import list.

**Migrations run on startup.** `app/database/migrations.py` runs `alembic upgrade head` during the FastAPI lifespan (before the first request), so a hosted deploy can never serve code whose models are ahead of the database schema — the failure mode is query-time errors like `column cart_items.created_at does not exist`. A failing migration aborts startup instead of booting against a stale schema. Disable it with `RUN_MIGRATIONS_ON_STARTUP=false` only if the release pipeline migrates as its own step. Manual `alembic upgrade head` is still the way to migrate locally.

```bash
alembic revision --autogenerate -m "description"
alembic upgrade head
```

## Git Conventions

Commit messages are short, lowercase, imperative, and describe the change — e.g. `added products and product-details ui design and functionalities`. Follow the existing style. Use snake_case for Python, camelCase for TypeScript.

## Known Gaps and Gotchas

Phases 01–08 of `docs/features.md` are implemented. The remaining known gaps are deliberate or blocked on external pieces:

- **Razorpay returns `501`.** `payment_service.create_payment` implements `mock` only; the `razorpay` branch raises `501 Not Implemented`. The checkout UI offers mock only.
- **No trailing slashes on collection routes.** The storefront proxies `/api/*` through Next.js so the auth cookies stay first-party, and Next strips trailing slashes before proxying. Collection routes are therefore declared as `""` (e.g. `GET /api/carts`, `/api/orders`, `/api/payments`, `/api/products`), never `"/"` — FastAPI's automatic `307` would redirect the browser to the API's own origin and drop the cookie.
- **Email is console-only.** Verification and password-reset links, order-placed notices, and shipping-status notices are printed to the backend console (`app/services/user.py`, `app/services/notifications.py`) because no mail provider is configured. Links point at `FRONTEND_BASE_URL`.
- **Address cardinality.** `User.shipping_address` is a scalar relationship, but the API supports multiple addresses; per-address queries always scope by `user_id`.
- **Wishlist/save-for-later (F14)** is not built — no backend endpoint exists (backlog).
- **Profile editing (A17)** is blocked — there is no account-update endpoint for name/email.
- **Admin users UI.** `GET /api/admin/users` exists (paginated, `search`), but no admin screen consumes it yet.
- **Rate limiting is per-process.** `RateLimitMiddleware` keeps counters in memory, which is fine for a single worker; use a shared store (e.g. Redis) behind multiple workers/instances.
- **Media paths.** Product images are stored as filesystem paths (`media\images\...`) and served at `/media/...`. Resolve them with `getMediaUrl` from `lib/media.ts` before passing to `next/image`.
- **No tests or CI.** This is deliberate — see the "No Testing Policy" above. Do not add test files or test tooling. Verify changes by running both servers manually.

## Before You Finish

- Run `npm run lint` in `frontend/` and fix issues in files you touched.
- Run `alembic upgrade head` if you changed any model in `backend/app/database/models.py`, and include the generated migration.
- Never commit `.env` files or anything under `backend/venv/`; avoid adding new files under `backend/media/` (existing images are tracked, but uploads belong in storage).
- Confirm CORS still permits the frontend origin if you change `backend/app/main.py`.
- When adding a backend endpoint, keep the `router → schema → service → model` split and scope queries by the authenticated `user.id`.
- Keep money as `float` in models/schemas and do `Decimal` arithmetic inside `order_service.checkout`; the transaction is committed by the service that starts it.
- When adding a frontend data hook, use the matching API slice (RTK Query for catalog reads, Axios for session-bearing calls) and keep filters in `productFilterSlice`.
- Do not add or run automated tests. Verify by running the app manually (`npm run dev` + `uvicorn`) and checking the changed flow in the browser.
