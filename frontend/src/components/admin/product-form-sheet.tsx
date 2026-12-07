"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ImageIcon, Loader2, Plus, UploadCloud } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { InlineAlert } from "@/components/admin/ui";
import { createProduct, updateProduct } from "@/lib/admin-api";
import { getMediaUrl } from "@/lib/media";
import { getApiErrorMessage } from "@/lib/api-error";
import type { Category } from "@/lib/types/category";
import type { Product } from "@/lib/types/product";

export function ProductFormSheet({
  product,
  categories,
  onClose,
  onSaved,
}: {
  product: Product | null;
  categories: Category[];
  onClose: () => void;
  onSaved: (message: string) => void;
}) {
  const isEditing = Boolean(product);

  const [title, setTitle] = useState(product?.title ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(
    product ? String(product.price) : "",
  );
  const [stock, setStock] = useState(
    product ? String(product.stock_quantity) : "0",
  );
  const [selectedCategories, setSelectedCategories] = useState<string[]>(
    product?.categories.map((category) => category.id) ?? [],
  );
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(
    getMediaUrl(product?.image_url),
  );
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    return () => {
      if (preview?.startsWith("blob:")) {
        URL.revokeObjectURL(preview);
      }
    };
  }, [preview]);

  const toggleCategory = (categoryId: string) => {
    setSelectedCategories((current) =>
      current.includes(categoryId)
        ? current.filter((id) => id !== categoryId)
        : [...current, categoryId],
    );
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    setImageFile(file);
    setPreview(file ? URL.createObjectURL(file) : null);
    setError(null);
  };

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const numericPrice = Number(price);
    const numericStock = Number(stock);

    if (!title.trim()) {
      setError("Product title is required.");
      return;
    }

    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setError("Price must be greater than zero.");
      return;
    }

    if (!Number.isInteger(numericStock) || numericStock < 0) {
      setError("Stock quantity must be a whole number of zero or more.");
      return;
    }

    if (!isEditing && !imageFile) {
      setError(
        "An image is required when creating a product. The current API expects an uploaded image.",
      );
      return;
    }

    setIsSaving(true);

    try {
      if (product) {
        await updateProduct(product.id, {
          title: title.trim(),
          description: description.trim(),
          price: numericPrice,
          stockQuantity: numericStock,
        });
        onSaved(`"${title.trim()}" was updated.`);
      } else if (imageFile) {
        await createProduct({
          title: title.trim(),
          description: description.trim(),
          price: numericPrice,
          stockQuantity: numericStock,
          categoryIds: selectedCategories,
          image: imageFile,
        });
        onSaved(`"${title.trim()}" was added to the catalog.`);
      }
    } catch (submitError) {
      setError(
        getApiErrorMessage(
          submitError,
          "Could not save the product. Please try again.",
        ),
      );
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Sheet open onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="flex w-full flex-col gap-0 overflow-hidden p-0 sm:max-w-xl"
      >
        <SheetHeader className="border-b border-border px-6 py-5 pr-12">
          <SheetTitle>
            {isEditing ? "Edit product" : "Add a new product"}
          </SheetTitle>
          <SheetDescription>
            {isEditing
              ? "Update the catalog details for this item. Changes are sent to the product PATCH endpoint."
              : "Create a catalog item. The product is submitted as multipart/form-data with its image."}
          </SheetDescription>
        </SheetHeader>

        <form
          onSubmit={handleSubmit}
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5">
            {error && <InlineAlert tone="error">{error}</InlineAlert>}

            <div className="space-y-2">
              <Label
                htmlFor="product-title"
                className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Title <span className="text-destructive">*</span>
              </Label>
              <Input
                id="product-title"
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                placeholder="e.g. Organic Hass Avocado"
                className="h-11"
                autoFocus
              />
            </div>

            <div className="space-y-2">
              <Label
                htmlFor="product-description"
                className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Description
              </Label>
              <textarea
                id="product-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Short description shown on the product page"
                rows={4}
                className="w-full resize-none rounded-lg border border-input bg-transparent px-3 py-2 text-sm outline-none transition-colors placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="space-y-2">
                <Label
                  htmlFor="product-price"
                  className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  Price <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="product-price"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  placeholder="0.00"
                  className="h-11"
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="product-stock"
                  className="text-xs font-semibold uppercase tracking-wide text-muted-foreground"
                >
                  Stock quantity <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="product-stock"
                  type="number"
                  min="0"
                  step="1"
                  value={stock}
                  onChange={(event) => setStock(event.target.value)}
                  className="h-11"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                Product image{" "}
                {!isEditing && <span className="text-destructive">*</span>}
              </Label>

              <div className="flex items-start gap-4 rounded-xl border border-dashed border-border bg-muted/30 p-3">
                <div className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-border bg-muted">
                  {preview ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={preview}
                      alt="Product preview"
                      className="size-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="size-6 text-muted-foreground" />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  {isEditing ? (
                    <p className="text-xs text-muted-foreground">
                      Image replacement is not supported by the current update
                      endpoint. The existing image is kept.
                    </p>
                  ) : (
                    <>
                      <label
                        htmlFor="product-image"
                        className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border bg-background px-3 py-2 text-xs font-semibold text-foreground transition-colors hover:border-primary hover:text-primary"
                      >
                        <UploadCloud className="size-4" />
                        Choose image
                        <input
                          id="product-image"
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={handleFileChange}
                        />
                      </label>
                      <p className="mt-2 text-[11px] leading-relaxed text-muted-foreground">
                        PNG, JPG or WEBP. The backend saves the file under{" "}
                        <code className="rounded bg-muted px-1 py-0.5">
                          media/images
                        </code>
                        .
                      </p>
                      {imageFile && (
                        <p className="mt-1 truncate text-[11px] font-medium text-primary">
                          {imageFile.name}
                        </p>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <Label className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Categories
                </Label>
                <Link
                  href="/admin/categories"
                  className="text-[11px] font-semibold text-primary hover:underline"
                >
                  Manage categories
                </Link>
              </div>

              {isEditing && (
                <p className="rounded-lg bg-warning/10 px-3 py-2 text-[11px] leading-relaxed text-warning ring-1 ring-warning/20">
                  Category reassignment is disabled because the current PATCH
                  endpoint rejects category IDs. Create the product with the
                  right categories instead.
                </p>
              )}

              {categories.length === 0 ? (
                <p className="rounded-lg border border-dashed border-border px-3 py-4 text-xs text-muted-foreground">
                  No categories exist yet.{" "}
                  <Link
                    href="/admin/categories"
                    className="font-semibold text-primary hover:underline"
                  >
                    Create one
                  </Link>{" "}
                  to organize products.
                </p>
              ) : (
                <div className="grid max-h-44 gap-2 overflow-y-auto rounded-lg border border-border p-3 sm:grid-cols-2">
                  {categories.map((category) => {
                    const checked = selectedCategories.includes(category.id);
                    return (
                      <label
                        key={category.id}
                        className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1 text-sm text-foreground transition-colors hover:bg-muted"
                      >
                        <Checkbox
                          checked={checked}
                          disabled={isEditing}
                          onCheckedChange={() => toggleCategory(category.id)}
                        />
                        <span className="truncate">{category.name}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-border bg-card px-6 py-4">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              disabled={isSaving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSaving}>
              {isSaving ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Saving…
                </>
              ) : isEditing ? (
                "Save changes"
              ) : (
                <>
                  <Plus className="size-4" />
                  Create product
                </>
              )}
            </Button>
          </div>
        </form>
      </SheetContent>
    </Sheet>
  );
}
