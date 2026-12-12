import { Star } from "lucide-react";

import { cn } from "@/lib/utils";

interface RatingProps {
  value?: number | null;
  count?: number | null;
  className?: string;
}

export function Rating({ value = 0, count = 0, className }: RatingProps) {
  const rating = Math.max(0, Math.min(5, value ?? 0));
  const filled = Math.round(rating);

  return (
    <div
      className={cn("flex items-center gap-1.5", className)}
      aria-label={`Rated ${rating.toFixed(1)} out of 5`}
    >
      <span className="flex items-center gap-0.5" aria-hidden="true">
        {Array.from({ length: 5 }).map((_, index) => (
          <Star
            key={index}
            className={cn(
              "size-3",
              index < filled
                ? "fill-warning text-warning"
                : "fill-transparent text-border",
            )}
          />
        ))}
      </span>
      <span className="text-[11px] font-medium tabular-nums text-muted-foreground">
        {rating > 0 ? rating.toFixed(1) : "New"}
        {count ? ` (${count})` : ""}
      </span>
    </div>
  );
}
