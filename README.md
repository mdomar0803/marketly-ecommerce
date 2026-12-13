# Tanimshut — E-Commerce Platform

A full-stack e-commerce app with two independent packages:

- **`backend/`** — FastAPI + SQLModel + PostgreSQL (asyncpg) + Alembic
- **`frontend/`** — Next.js (App Router) + React + TypeScript + Tailwind v4 + Redux Toolkit

There is no monorepo tooling; each side is installed and run separately.

## Prerequisites

- Node.js 20+ and npm
- Python 3.11+
- PostgreSQL running locally

## Backend setup

```bash
cd backend
python -m venv venv
source venv/Scripts/activate      # Windows (Git Bash). PowerShell: venv\Scripts\Activate.ps1
pip install -r requirements.txt
cp .env.example .env              # then fill in real values
alembic upgrade head
uvicorn app.main:app --reload
```

The API runs at http://localhost:8000 (interactive docs at `/docs`). Run it from
`backend/` — both `./.env` loading and the `media/` static mount are relative to the
working directory.

### Backend environment (`backend/.env`)

| Key | Purpose |
|---|---|
| `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_NAME` | PostgreSQL connection |
| `JWT_SECRET`, `JWT_ALGORITHM`, `JWT_ACCESS_TOKEN_TIME_MIN`, `JWT_REFRESH_TOKEN_TIME_DAY` | Auth tokens |
| `EMAIL_VERIFICATION_TOKEN_TIME_HOUR`, `EMAIL_PASSWORD_RESET_TOKEN_HOUR` | Email token lifetimes |
| `COOKIE_SECURE` | `true` under HTTPS; `false` for local HTTP |
| `COOKIE_SAMESITE` | `auto` \| `lax` \| `strict` \| `none` — `auto` = `none` when secure, else `lax`. Use `none` when the frontend and API are on different domains |
| `FRONTEND_BASE_URL` | Storefront origin used in emailed links |
| `CORS_ORIGINS` | Comma-separated allowed browser origins (credentials require explicit origins) |
| `RATE_LIMIT_ENABLED`, `RATE_LIMIT_PER_MINUTE` | Per-client request throttling |

## Frontend setup

```bash
cd frontend
npm install
cp .env.example .env              # then fill in real values
npm run dev
```

The storefront runs at http://localhost:3000.

### Frontend environment (`frontend/.env`)

| Key | Purpose |
|---|---|
| `NEXT_PUBLIC_API_BASE_URL` | Backend base URL (defaults to `http://localhost:8000`). Browser auth/cart calls use `/api/*` on the storefront origin and are proxied here by a Next.js rewrite, so auth cookies stay first-party even when the API is on another domain |
| `NEXT_PUBLIC_SITE_URL` | Public storefront origin (canonical URLs, sitemap, robots) |

## Common scripts

| Command | Location | Purpose |
|---|---|---|
| `uvicorn app.main:app --reload` | backend | Run the API |
| `alembic upgrade head` | backend | Apply migrations |
| `alembic revision --autogenerate -m "…"` | backend | Create a migration after a model change |
| `npm run dev` | frontend | Run the storefront |
| `npm run build` | frontend | Production build |
| `npm run lint` | frontend | ESLint |

## Feature highlights

- Storefront: home with real "Deals of the Day", shop with category/price filters and
  pagination, product detail with related products and stock-aware add-to-cart.
- Cart & checkout: persisted cart, saved-address picker, and **mock** payment checkout with
  an order confirmation and printable receipt.
- Account: order history with live tracking, cancel, reorder, payments/receipts, address
  book, profile, and security (password change).
- Admin: catalog management (create/edit/delete products, categories), a fulfilment board
  with validated shipping transitions, payments overview, and settings.
- Content: contact and newsletter forms persist to the database.

## Notes

- **Payments are mocked.** The `mock` gateway succeeds by default (a "simulate failure"
  toggle exercises the decline path); Razorpay returns `501`.
- **Email is console-only.** Verification/reset links and order notices print to the
  backend console because no mail provider is configured.
- **No automated tests.** This is intentional — verify changes by running both servers and
  checking the flow in the browser.

See `AGENTS.md` for contributor conventions and `docs/features.md` for the delivery plan.
