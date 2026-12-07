"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";

import { getMediaUrl } from "@/lib/media";
import type { Product } from "@/lib/types/product";
import { cn } from "@/lib/utils";

export function ProductThumb({
  product,
  className,
}: {
  product: Product;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);
  const src = getMediaUrl(product.image_url);

  if (!src || failed) {
    return (
      <span
        className={cn(
          "flex size-12 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground ring-1 ring-border",
          className,
        )}
      >
        <ImageIcon className="size-5" />
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt=""
      width={48}
      height={48}
      unoptimized
      onError={() => setFailed(true)}
      className={cn(
        "size-12 shrink-0 rounded-lg object-cover ring-1 ring-border",
        className,
      )}
    />
  );
}
