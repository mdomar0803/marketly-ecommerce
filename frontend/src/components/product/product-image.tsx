"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";

interface ProductImageProps {
  src?: string | null;
  alt: string;
  fill?: boolean;
  sizes?: string;
  priority?: boolean;
  className?: string;
}

/**
 * Product image with a built-in fallback. When the source is missing or the
 * remote host fails (e.g. a dead placeholder provider), it renders a neutral
 * placeholder tile instead of the browser's broken-image icon.
 */
export function ProductImage({
  src,
  alt,
  fill,
  sizes,
  priority,
  className,
}: ProductImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <span
        role="img"
        aria-label={alt}
        className="flex h-full w-full items-center justify-center bg-muted/60 text-muted-foreground dark:bg-muted/40"
      >
        <ImageIcon className="size-8" aria-hidden="true" />
      </span>
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill={fill}
      sizes={sizes}
      priority={priority}
      className={className}
      onError={() => setFailed(true)}
    />
  );
}
