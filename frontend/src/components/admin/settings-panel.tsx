"use client";

import { useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  Loader2,
  LogOut,
  ServerCog,
  ShieldCheck,
  XCircle,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  AdminBadge,
  AdminPageHeader,
  InlineAlert,
  MethodBadge,
  SectionCard,
  StatusPill,
} from "@/components/admin/ui";
import { useAuth } from "@/context/auth-context";
import { verifyAdminAccess } from "@/lib/admin-api";
import { API_BASE_URL } from "@/lib/media";
import { adminEndpoints, adminEndpointGroups } from "@/lib/admin-endpoints";
import { getApiErrorMessage } from "@/lib/api-error";
import { initials } from "@/lib/format";

export function SettingsPanel() {
  const { user, logout } = useAuth();
  const [isVerifying, setIsVerifying] = useState(false);
  const [accessMessage, setAccessMessage] = useState<string | null>(null);
  const [accessError, setAccessError] = useState<string | null>(null);

  const handleVerify = async () => {
    setIsVerifying(true);
    setAccessMessage(null);
    setAccessError(null);

    try {
      const response = await verifyAdminAccess();
      setAccessMessage(response.message);
    } catch (error) {
      setAccessError(
        getApiErrorMessage(
          error,
          "The admin access check failed. Your session may have expired.",
        ),
      );
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Workspace"
        title="Settings"
        description="Review your admin account, verify access, and see exactly which admin endpoints power this dashboard."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <SectionCard
            title="Admin account"
            description="The identity returned by GET /api/account/me."
          >
            {user && (
              <>
                <div className="flex items-center gap-4">
                  <span className="flex size-14 shrink-0 items-center justify-center rounded-2xl bg-primary/10 font-heading text-lg font-bold text-primary ring-1 ring-primary/20">
                    {initials(user.name)}
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="truncate font-heading text-lg font-bold text-foreground">
                        {user.name}
                      </p>
                      {user.is_admin && <AdminBadge />}
                    </div>
                    <p className="truncate text-sm text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </div>

                <dl className="mt-5 grid gap-3 sm:grid-cols-2">
                  <div className="rounded-lg border border-border px-4 py-3">
                    <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Administrator
                    </dt>
                    <dd className="mt-1.5">
                      <StatusPill tone={user.is_admin ? "success" : "danger"}>
                        {user.is_admin ? "Enabled" : "Disabled"}
                      </StatusPill>
                    </dd>
                  </div>
                  <div className="rounded-lg border border-border px-4 py-3">
                    <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Account status
                    </dt>
                    <dd className="mt-1.5">
                      <StatusPill
                        tone={user.is_active === false ? "danger" : "success"}
                      >
                        {user.is_active === false ? "Inactive" : "Active"}
                      </StatusPill>
                    </dd>
                  </div>
                  <div className="rounded-lg border border-border px-4 py-3">
                    <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      Email verified
                    </dt>
                    <dd className="mt-1.5">
                      <StatusPill
                        tone={user.is_verified ? "success" : "warning"}
                      >
                        {user.is_verified ? "Verified" : "Pending"}
                      </StatusPill>
                    </dd>
                  </div>
                  <div className="rounded-lg border border-border px-4 py-3">
                    <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                      User ID
                    </dt>
                    <dd className="mt-1.5 break-all font-mono text-[11px] text-foreground">
                      {user.id}
                    </dd>
                  </div>
                </dl>

                <div className="mt-5 flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/">
                      <ExternalLink className="size-4" />
                      View storefront
                    </Link>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive hover:bg-destructive/10"
                    onClick={() => void logout()}
                  >
                    <LogOut className="size-4" />
                    Sign out
                  </Button>
                </div>
              </>
            )}
          </SectionCard>

          <SectionCard
            title="Admin access check"
            description="Confirms the session can reach the protected admin route."
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <code className="break-all rounded-md bg-muted px-3 py-2 font-mono text-[11px] text-foreground">
                GET /api/account/admin
              </code>
              <Button
                size="sm"
                onClick={handleVerify}
                disabled={isVerifying}
              >
                {isVerifying ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <ShieldCheck className="size-4" />
                )}
                Verify access
              </Button>
            </div>

            {accessMessage && (
              <InlineAlert tone="success" className="mt-4">
                <span className="flex items-start gap-2">
                  <CheckCircle2 className="size-4 shrink-0" />
                  {accessMessage}
                </span>
              </InlineAlert>
            )}

            {accessError && (
              <InlineAlert tone="error" className="mt-4">
                <span className="flex items-start gap-2">
                  <XCircle className="size-4 shrink-0" />
                  {accessError}
                </span>
              </InlineAlert>
            )}
          </SectionCard>

          <SectionCard
            title="Environment"
            description="Connection used by the frontend."
          >
            <dl className="space-y-3 text-sm">
              <div className="flex flex-col gap-1 rounded-lg border border-border px-4 py-3">
                <dt className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
                  API base URL
                </dt>
                <dd className="break-all font-mono text-xs text-foreground">
                  {API_BASE_URL}
                </dd>
              </div>
              <div className="flex items-start gap-2 rounded-lg border border-border px-4 py-3">
                <ServerCog className="mt-0.5 size-4 shrink-0 text-muted-foreground" />
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Admin requests use the shared axios client with
                  <code className="mx-1 rounded bg-muted px-1 py-0.5 text-[11px]">
                    withCredentials
                  </code>
                  so the HTTP-only access token cookie is sent to the API.
                </p>
              </div>
            </dl>
          </SectionCard>
        </div>

        <SectionCard
          title="Admin API surface"
          description="Every admin-only endpoint in the backend router."
          bodyClassName="p-0"
        >
          <div className="divide-y divide-border">
            {adminEndpointGroups.map((group) => {
              const endpoints = adminEndpoints.filter(
                (endpoint) => endpoint.group === group,
              );

              return (
                <div key={group} className="px-5 py-4">
                  <p className="mb-2.5 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">
                    {group}
                  </p>
                  <ul className="space-y-2.5">
                    {endpoints.map((endpoint) => (
                      <li
                        key={`${endpoint.method}-${endpoint.path}`}
                        className="flex items-start gap-3"
                      >
                        <MethodBadge method={endpoint.method} />
                        <div className="min-w-0">
                          <p className="break-all font-mono text-[11px] text-foreground">
                            {endpoint.path}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {endpoint.label}
                          </p>
                          {endpoint.note && (
                            <p className="mt-0.5 text-[11px] text-muted-foreground/80">
                              {endpoint.note}
                            </p>
                          )}
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </SectionCard>
      </div>

      <SectionCard
        title="Current API notes"
        description="Known limitations that shaped this dashboard."
      >
        <ul className="grid gap-3 sm:grid-cols-2">
          {[
            "Product creation requires an image file because the create service always calls the upload helper.",
            "The product PATCH endpoint rejects category IDs, so category reassignment is disabled while editing.",
            "Image replacement is not accepted by the product PATCH route; the existing image is preserved.",
            "There are no admin list endpoints for users, orders, or payments yet, so those pages are intentionally omitted.",
          ].map((note) => (
            <li
              key={note}
              className="flex items-start gap-2.5 rounded-lg border border-warning/20 bg-warning/5 px-3.5 py-3"
            >
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" />
              <span className="text-xs leading-relaxed text-muted-foreground">
                {note}
              </span>
            </li>
          ))}
        </ul>
      </SectionCard>
    </div>
  );
}
