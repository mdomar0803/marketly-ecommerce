"use client";

import { useState } from "react";
import {
  Check,
  Info,
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
  Tags,
  Trash2,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  AdminPageHeader,
  EmptyState,
  InlineAlert,
  SectionCard,
} from "@/components/admin/ui";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { useGetCategoriesQuery } from "@/redux/services/categoryApi";
import { createCategory, deleteCategory, updateCategory } from "@/lib/admin-api";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Category } from "@/lib/types/category";

export function CategoriesManager() {
  const { data: categories = [], isLoading, isFetching, isError, refetch } =
    useGetCategoriesQuery();

  const [name, setName] = useState("");
  const [isCreating, setIsCreating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingName, setEditingName] = useState("");
  const [isSavingName, setIsSavingName] = useState(false);
  const [notice, setNotice] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const handleCreate = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNotice(null);

    const trimmed = name.trim();
    if (!trimmed) {
      setNotice({ tone: "error", message: "Category name is required." });
      return;
    }

    setIsCreating(true);
    try {
      const category = await createCategory(trimmed);
      setName("");
      setNotice({
        tone: "success",
        message: `Category "${category.name}" was created.`,
      });
      await refetch();
    } catch (error) {
      setNotice({
        tone: "error",
        message: getApiErrorMessage(
          error,
          "Could not create the category. Please try again.",
        ),
      });
    } finally {
      setIsCreating(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setIsDeleting(true);
    try {
      await deleteCategory(deleteTarget.id);
      setNotice({
        tone: "success",
        message: `Category "${deleteTarget.name}" was deleted.`,
      });
      setDeleteTarget(null);
      await refetch();
    } catch (error) {
      setNotice({
        tone: "error",
        message: getApiErrorMessage(
          error,
          "Could not delete the category. It may still be linked to products.",
        ),
      });
      setDeleteTarget(null);
    } finally {
      setIsDeleting(false);
    }
  };

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setEditingName(category.name);
    setNotice(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditingName("");
  };

  const handleRename = async (category: Category) => {
    const trimmed = editingName.trim();

    if (!trimmed) {
      setNotice({ tone: "error", message: "Category name is required." });
      return;
    }

    if (trimmed === category.name) {
      cancelEdit();
      return;
    }

    setIsSavingName(true);
    try {
      const updated = await updateCategory(category.id, trimmed);
      setNotice({
        tone: "success",
        message: `Category renamed to "${updated.name}".`,
      });
      cancelEdit();
      await refetch();
    } catch (error) {
      setNotice({
        tone: "error",
        message: getApiErrorMessage(
          error,
          "Could not rename the category. The name may already be taken.",
        ),
      });
    } finally {
      setIsSavingName(false);
    }
  };

  return (
    <div className="space-y-6">
      <AdminPageHeader
        eyebrow="Catalog"
        title="Categories"
        description="Create and remove the categories used to group products across the storefront."
        actions={
          <Button
            variant="outline"
            onClick={() => void refetch()}
            disabled={isFetching}
          >
            {isFetching ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <RefreshCw className="size-4" />
            )}
            Refresh
          </Button>
        }
      />

      {notice && (
        <InlineAlert tone={notice.tone}>
          <div className="flex items-start justify-between gap-3">
            <span>{notice.message}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss message"
              className="shrink-0 opacity-70 transition-opacity hover:opacity-100"
            >
              <X className="size-3.5" />
            </button>
          </div>
        </InlineAlert>
      )}

      {isError && (
        <InlineAlert tone="error">
          Could not load categories from the API. Refresh the page to try again.
        </InlineAlert>
      )}

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-1">
          <SectionCard
            title="New category"
            description="Categories get a generated slug automatically."
          >
            <form onSubmit={handleCreate} className="space-y-4">
              <div className="space-y-2">
                <Label
                  htmlFor="category-name"
                  className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  Category name
                </Label>
                <Input
                  id="category-name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="e.g. Fresh Produce"
                  className="h-11"
                  maxLength={50}
                />
              </div>
              <Button
                type="submit"
                className="w-full"
                disabled={isCreating || !name.trim()}
              >
                {isCreating ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Plus className="size-4" />
                )}
                Create category
              </Button>
            </form>

            <div className="mt-5 rounded-lg border border-new/20 bg-new/5 p-3">
              <p className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wide text-new">
                <Info className="size-3.5" />
                API note
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                Categories can be created, renamed, and deleted. The slug is
                regenerated whenever the name changes.
              </p>
            </div>
          </SectionCard>
        </div>

        <div className="lg:col-span-2">
          <SectionCard
            title="All categories"
            description={
              categories.length > 0
                ? `${categories.length} categor${categories.length === 1 ? "y" : "ies"} available`
                : "Categories exposed by the catalog API"
            }
            bodyClassName="p-0"
          >
            {isLoading ? (
              <div className="divide-y divide-border">
                {Array.from({ length: 5 }).map((_, index) => (
                  <div
                    key={index}
                    className="flex items-center gap-3 px-5 py-4"
                  >
                    <div className="size-10 animate-pulse rounded-lg bg-muted" />
                    <div className="space-y-2">
                      <div className="h-3.5 w-32 animate-pulse rounded bg-muted" />
                      <div className="h-3 w-20 animate-pulse rounded bg-muted" />
                    </div>
                  </div>
                ))}
              </div>
            ) : categories.length === 0 && !isError ? (
              <EmptyState
                icon={Tags}
                title="No categories yet"
                description="Create a category to start grouping the catalog."
              />
            ) : isError ? (
              <div className="px-5 py-10 text-center text-sm text-muted-foreground">
                Category data is unavailable right now.
              </div>
            ) : (
              <ul className="divide-y divide-border">
                {categories.map((category) => (
                  <li
                    key={category.id}
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-muted/30"
                  >
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 font-heading text-sm font-bold uppercase text-primary ring-1 ring-primary/15">
                      {category.name.charAt(0)}
                    </span>

                    {editingId === category.id ? (
                      <div className="min-w-0 flex-1 space-y-2">
                        <Input
                          value={editingName}
                          onChange={(event) =>
                            setEditingName(event.target.value)
                          }
                          onKeyDown={(event) => {
                            if (event.key === "Enter") {
                              event.preventDefault();
                              void handleRename(category);
                            }
                            if (event.key === "Escape") cancelEdit();
                          }}
                          maxLength={50}
                          className="h-9"
                          autoFocus
                          aria-label={`Rename ${category.name}`}
                        />
                        <div className="flex items-center gap-2">
                          <Button
                            size="sm"
                            onClick={() => void handleRename(category)}
                            disabled={isSavingName || !editingName.trim()}
                          >
                            {isSavingName ? (
                              <Loader2 className="size-3.5 animate-spin" />
                            ) : (
                              <Check className="size-3.5" />
                            )}
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={cancelEdit}
                            disabled={isSavingName}
                          >
                            Cancel
                          </Button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-heading text-sm font-bold text-foreground">
                            {category.name}
                          </p>
                          <p className="truncate font-mono text-[11px] text-muted-foreground">
                            /{category.slug}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => startEdit(category)}
                          className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-primary/10 hover:text-primary"
                          aria-label={`Rename ${category.name}`}
                          title={`Rename ${category.name}`}
                        >
                          <Pencil className="size-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(category)}
                          className="flex size-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive"
                          aria-label={`Delete ${category.name}`}
                          title={`Delete ${category.name}`}
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </SectionCard>
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onOpenChange={(open) => {
          if (!open && !isDeleting) setDeleteTarget(null);
        }}
        title="Delete category?"
        description={
          <>
            <span className="font-semibold text-foreground">
              {deleteTarget?.name}
            </span>{" "}
            will be removed. Products linked to it may need to be reassigned.
          </>
        }
        confirmLabel="Delete category"
        destructive
        isLoading={isDeleting}
        onConfirm={handleDelete}
      />
    </div>
  );
}
