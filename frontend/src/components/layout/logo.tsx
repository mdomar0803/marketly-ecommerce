import Link from "next/link";

import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "flex size-11 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm",
        className,
      )}
    >
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
        className="size-6"
      >
        {/* basket body */}
        <path d="M4.2 9.2h15.6l-1.5 9.1a2.2 2.2 0 0 1-2.2 1.8H7.9a2.2 2.2 0 0 1-2.2-1.8Z" />
        {/* basket rim */}
        <path d="M3 9.2h18" />
        {/* handle */}
        <path d="M8.4 9.2 12 4.2l3.6 5" />
        {/* vertical weave lines */}
        <path d="M9.6 9.4 9 19.9" />
        <path d="M14.4 9.4l.6 10.5" />
        <path d="M4.9 12.6h14.2" />
        <path d="M4.6 15.9h14.8" />
      </svg>
    </span>
  );
}

export function Logo({
  href = "/",
  className,
}: {
  href?: string;
  className?: string;
}) {
  return (
    <Link
      href={href}
      aria-label="Tanimshut home"
      className={cn("flex shrink-0 items-center gap-2.5", className)}
    >
      <LogoMark />
      <span className="flex flex-col leading-none">
        <span className="font-heading text-[1.35rem] font-bold tracking-tight text-foreground">
          Tanimshut
        </span>
        <span className="mt-1 text-[9px] font-semibold uppercase tracking-[0.19em] text-muted-foreground">
          Fashion &amp; Electronics
        </span>
      </span>
    </Link>
  );
}
