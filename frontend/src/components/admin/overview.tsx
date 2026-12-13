"use client";

import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  Loader2,
  Package,
  Plus,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Tags,
  Truck,
  Wallet,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  AdminPageHeader,
  EmptyState,
  InlineAlert,
  ProgressBar,
  SectionCard,
  StatCard,
  StockPill,
} from "@/components/admin/ui";
import { ProductThumb } from "@/components/admin/product-thumb";
import { useAuth } from "@/context/auth-context";
import { useGetProductsQuery } from "@/redux/services/productApi";
import { useGetCategoriesQuery } from "@/redux/services/categoryApi";
import { adminEndpoints, adminEndpointGroups } from "@/lib/admin-endpoints";
import {
  formatCompactCurrency,
  formatCurrency,
  formatNumber,
  initials,
} from "@/lib/format";

const QUICK_ACTIONS = [
  {
    href: "/admin/products",
    title: "Add a product",
    description: "Upload an image and publish a new catalog item.",
    icon: Package,
  },
  {
    href: "/admin/categories",
    title: "Create a category",
    description: "Group products and keep the catalog organized.",
    icon: Tags,
  },
  {
    href: "/admin/shipping",
    title: "Update shipping",
    description: "Move an existing order to its next fulfilment stage.",
    icon: Truck,
  },
  {
    href: "/admin/settings",
    title: "Verify admin access",
    description: "Run the protected admin check and inspect the API map.",
    icon: ShieldCheck,
  },
];

const DISTRIBUTION_TONES = ["primary", "blue", "violet", "amber", "rose"] as const;

export function AdminOverview() {
  const { user } = useAuth();

  const {
    data: productData,
    isLoading: productsLoading,
    isFetching: productsFetching,
    isError,
    refetch,
  } = useGetProductsQuery({ limit: 100, page: 1 });

  const {
    data: categories = [],
    isLoading: categoriesLoading,
    isFetching: categoriesFetching,
    refetch: refetchCategories,
  } = useGetCategoriesQuery();

  const products = productData?.items ?? [];
  const total = productData?.total ?? 0;
  const loaded = products.length;

  const lowStock = products.filter(
    (product) => product.stock_quantity > 0 && product.stock_quantity <= 10,
  ).length;
  const outOfStock = products.filter(
    (product) => product.stock_quantity === 0,
  ).length;
  const healthy = products.filter(
    (product) => product.stock_quantity > 10,
  ).length;

  const inventoryValue = products.reduce(
    (sum, product) => sum + product.price * product.stock_quantity,
    0,
  );

  const healthyPct = loaded > 0 ? (healthy / loaded) * 100 : 0;
  const lowPct = loaded > 0 ? (lowStock / loaded) * 100 : 0;
  const outPct = loaded > 0 ? (outOfStock / loaded) * 100 : 0;

  const donutBackground =
    loaded > 0
      ? `conic-gradient(var(--primary) 0 ${healthyPct}%, var(--warning) ${healthyPct}% ${
          healthyPct + lowPct
        }%, var(--destructive) ${healthyPct + lowPct}% 100%)`
      : "conic-gradient(var(--muted) 0 100%)";

  const categoryCounts = categories
    .map((category) => ({
      ...category,
      count: products.filter((product) =>
        product.categories.some((item) => item.id === category.id),
      ).length,
    }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  const maxCategoryCount = Math.max(
    1,
    ...categoryCounts.map((category) => category.count),
  );

  const firstName = user?.name?.split(" ")[0] ?? "admin";
  const loadedHint =
    total > loaded
      ? `Based on the latest ${loaded} catalog rows`
      : "Across the full loaded catalog";

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-secondary p-6 text-secondary-foreground sm:p-8">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-16 -top-20 size-64 rounded-full bg-primary/20 blur-3xl"
        />
        <div
          aria-hidden
          className="pointer-events-none absolute -bottom-24 right-24 size-56 rounded-full bg-primary/10 blur-3xl"
        />

        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-primary/15 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-primary ring-1 ring-primary/25">
              <Sparkles className="size-3" />
              Admin workspace
            </span>
            <h1 className="mt-3 font-heading text-2xl font-bold tracking-tight text-secondary-foreground sm:text-3xl">
              Welcome back, {firstName}.
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-secondary-foreground/70">
              Manage the Tanimshut catalog, keep categories tidy, and move
              orders through fulfilment — all from the admin endpoints that
              already exist in the backend.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <Button asChild>
                <Link href="/admin/products">
                  <Plus className="size-4" />
                  Add product
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                className="border-white/15 bg-white/5 text-secondary-foreground hover:bg-white/10 hover:text-secondary-foreground"
              >
                <Link href="/admin/shipping">
                  <Truck className="size-4" />
                  Update shipping
                </Link>
              </Button>
            </div>
          </div>

          <div className="w-full max-w-xs rounded-xl bg-white/5 p-4 ring-1 ring-white/10 backdrop-blur-sm">
            <div className="flex items-center gap-3">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/20 text-sm font-bold text-primary ring-1 ring-primary/30">
                {initials(user?.name)}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-secondary-foreground">
                  {user?.name ?? "Administrator"}
                </p>
                <p className="truncate text-[11px] text-secondary-foreground/55">
                  {user?.email ?? "Signed in"}
                </p>
              </div>
            </div>
            <div className="mt-4 flex items-center gap-2 rounded-lg bg-white/5 px-3 py-2 text-[11px] font-medium text-secondary-foreground/65 ring-1 ring-white/10">
              <CheckCircle2 className="size-3.5 text-primary" />
              Admin session active
            </div>
          </div>
        </div>
      </div>

      <AdminPageHeader
        eyebrow="Overview"
        title="Store at a glance"
        description="Live catalog signals from the product and category endpoints."
        actions={
          <Button
            variant="outline"
            onClick={() => {
              void refetch();
              void refetchCategories();
            }}
            disabled={productsFetching || categoriesFetching}
          >
            {productsFetching || categoriesFetching ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            Refresh
          </Button>
        }
      />

      {isError && (
        <InlineAlert tone="error">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span>Could not load the catalog overview.</span>
            <button
              type="button"
              onClick={() => void refetch()}
              className="font-semibold underline underline-offset-2"
            >
              Try again
            </button>
          </div>
        </InlineAlert>
      )}

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Total products"
          value={productsLoading ? "—" : formatNumber(total)}
          hint={loadedHint}
          icon={Package}
          tone="primary"
        />
        <StatCard
          label="Categories"
          value={categoriesLoading ? "—" : formatNumber(categories.length)}
          hint="Used to group the catalog"
          icon={Tags}
          tone="blue"
        />
        <StatCard
          label="Low stock"
          value={productsLoading ? "—" : formatNumber(lowStock)}
          hint="10 units or fewer, in loaded rows"
          icon={AlertTriangle}
          tone="amber"
        />
        <StatCard
          label="Inventory value"
          value={
            productsLoading ? "—" : formatCompactCurrency(inventoryValue)
          }
          hint="Price × stock across loaded rows"
          icon={Wallet}
          tone="violet"
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard
          title="Stock health"
          description="Loaded products grouped by availability."
        >
          {productsLoading ? (
            <div className="flex h-52 items-center justify-center">
              <Loader2 className="size-6 animate-spin text-primary" />
            </div>
          ) : loaded === 0 ? (
            <EmptyState
              title="No stock data"
              description="Add a product to see inventory health."
            />
          ) : (
            <div className="flex flex-col items-center gap-5">
              <div
                className="relative size-36 rounded-full"
                style={{ background: donutBackground }}
              >
                <div className="absolute inset-4 flex flex-col items-center justify-center rounded-full bg-card">
                  <span className="font-heading text-2xl font-bold text-foreground">
                    {formatNumber(loaded)}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
                    Products
                  </span>
                </div>
              </div>

              <ul className="w-full space-y-2.5">
                {[
                  {
                    label: "Healthy",
                    value: healthy,
                    pct: healthyPct,
                    dot: "bg-primary",
                  },
                  {
                    label: "Low stock",
                    value: lowStock,
                    pct: lowPct,
                    dot: "bg-warning",
                  },
                  {
                    label: "Out of stock",
                    value: outOfStock,
                    pct: outPct,
                    dot: "bg-destructive",
                  },
                ].map((item) => (
                  <li
                    key={item.label}
                    className="flex items-center justify-between gap-3 text-sm"
                  >
                    <span className="flex items-center gap-2 text-muted-foreground">
                      <span className={`size-2.5 rounded-full ${item.dot}`} />
                      {item.label}
                    </span>
                    <span className="font-semibold text-foreground">
                      {formatNumber(item.value)}
                      <span className="ml-1.5 text-xs font-normal text-muted-foreground">
                        {Math.round(item.pct)}%
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </SectionCard>

        <SectionCard
          className="lg:col-span-2"
          title="Category distribution"
          description="How the loaded catalog is spread across categories."
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin/categories">
                Manage
                <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
          }
        >
          {productsLoading || categoriesLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, index) => (
                <div key={index} className="space-y-2">
                  <div className="h-3 w-32 animate-pulse rounded bg-muted" />
                  <div className="h-2 w-full animate-pulse rounded-full bg-muted" />
                </div>
              ))}
            </div>
          ) : categoryCounts.length === 0 ? (
            <EmptyState
              icon={Tags}
              title="No categories yet"
              description="Create a category to organize the catalog."
              action={
                <Button size="sm" asChild>
                  <Link href="/admin/categories">
                    <Plus className="size-4" />
                    Create category
                  </Link>
                </Button>
              }
            />
          ) : (
            <ul className="space-y-4">
              {categoryCounts.map((category, index) => (
                <li key={category.id} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-3 text-sm">
                    <Link
                      href="/admin/products"
                      className="truncate font-medium text-foreground transition-colors hover:text-primary"
                    >
                      {category.name}
                    </Link>
                    <span className="shrink-0 text-xs text-muted-foreground">
                      <span className="font-semibold text-foreground">
                        {category.count}
                      </span>{" "}
                      product{category.count === 1 ? "" : "s"}
                    </span>
                  </div>
                  <ProgressBar
                    value={(category.count / maxCategoryCount) * 100}
                    tone={DISTRIBUTION_TONES[index % DISTRIBUTION_TONES.length]}
                  />
                </li>
              ))}
            </ul>
          )}
        </SectionCard>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <SectionCard
          className="lg:col-span-2"
          title="Recent products"
          description="The latest rows returned by the catalog endpoint."
          action={
            <Button variant="outline" size="sm" asChild>
              <Link href="/admin/products">
                Manage all
                <ArrowUpRight className="size-3.5" />
              </Link>
            </Button>
          }
          bodyClassName="p-0"
        >
          {productsLoading ? (
            <div className="divide-y divide-border">
              {Array.from({ length: 5 }).map((_, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 px-5 py-3.5"
                >
                  <div className="size-12 animate-pulse rounded-lg bg-muted" />
                  <div className="space-y-2">
                    <div className="h-3.5 w-40 animate-pulse rounded bg-muted" />
                    <div className="h-3 w-24 animate-pulse rounded bg-muted" />
                  </div>
                </div>
              ))}
            </div>
          ) : isError ? (
            <div className="px-5 py-10 text-center text-sm text-muted-foreground">
              Catalog data is unavailable right now.
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              icon={Package}
              title="No products yet"
              description="Create your first product to populate the storefront."
              action={
                <Button size="sm" asChild>
                  <Link href="/admin/products">
                    <Plus className="size-4" />
                    Add product
                  </Link>
                </Button>
              }
            />
          ) : (
            <ul className="divide-y divide-border">
              {products.slice(0, 5).map((product) => (
                <li
                  key={product.id}
                  className="flex items-center gap-3 px-5 py-3.5"
                >
                  <ProductThumb product={product} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-heading text-sm font-bold text-foreground">
                      {product.title}
                    </p>
                    <p className="truncate text-xs text-muted-foreground">
                      {product.categories.length > 0
                        ? product.categories
                            .map((category) => category.name)
                            .join(", ")
                        : "Uncategorized"}
                    </p>
                  </div>
                  <div className="hidden text-right sm:block">
                    <p className="font-heading text-sm font-bold text-foreground">
                      {formatCurrency(product.price)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {product.stock_quantity} units
                    </p>
                  </div>
                  <StockPill quantity={product.stock_quantity} />
                </li>
              ))}
            </ul>
          )}
        </SectionCard>

        <SectionCard
          title="Quick actions"
          description="Jump straight into the admin workflow."
          bodyClassName="p-3"
        >
          <ul className="space-y-1">
            {QUICK_ACTIONS.map((action) => {
              const Icon = action.icon;
              return (
                <li key={action.href}>
                  <Link
                    href={action.href}
                    className="group flex items-start gap-3 rounded-lg px-2.5 py-3 transition-colors hover:bg-muted"
                  >
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary ring-1 ring-primary/15 transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                      <Icon className="size-4" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-semibold text-foreground">
                        {action.title}
                      </span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-muted-foreground">
                        {action.description}
                      </span>
                    </span>
                    <ArrowUpRight className="mt-1 size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-primary" />
                  </Link>
                </li>
              );
            })}
          </ul>
        </SectionCard>
      </div>

      <SectionCard
        title="Admin API coverage"
        description="This dashboard is built only from the admin routes currently exposed by the backend."
        action={
          <Button variant="outline" size="sm" asChild>
            <Link href="/admin/settings">
              View details
              <ArrowUpRight className="size-3.5" />
            </Link>
          </Button>
        }
      >
        <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {adminEndpointGroups.map((group) => {
            const endpoints = adminEndpoints.filter(
              (endpoint) => endpoint.group === group,
            );

            return (
              <div
                key={group}
                className="rounded-lg border border-border bg-muted/20 p-4"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="font-heading text-sm font-bold text-foreground">
                    {group}
                  </p>
                  <span className="rounded-full bg-background px-2 py-0.5 text-[10px] font-bold text-muted-foreground ring-1 ring-border">
                    {endpoints.length} route{endpoints.length === 1 ? "" : "s"}
                  </span>
                </div>
                <ul className="mt-2.5 space-y-1.5">
                  {endpoints.map((endpoint) => (
                    <li
                      key={`${endpoint.method}-${endpoint.path}`}
                      className="flex items-center gap-2 text-[11px] text-muted-foreground"
                    >
                      <span className="w-10 shrink-0 font-mono font-bold text-foreground">
                        {endpoint.method}
                      </span>
                      <span className="truncate">{endpoint.label}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </SectionCard>
    </div>
  );
}
