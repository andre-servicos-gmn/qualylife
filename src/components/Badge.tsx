import type { ReactNode } from "react";

type Tom = "neutro" | "good" | "warn" | "bad" | "brand";

const TONS: Record<Tom, string> = {
  neutro: "bg-surface-2 text-muted border-border",
  good: "bg-good/10 text-good border-good/25",
  warn: "bg-warn/10 text-warn border-warn/25",
  bad: "bg-bad/10 text-bad border-bad/25",
  brand: "bg-brand/15 text-brand-soft border-brand/30",
};

export function Badge({
  children,
  tom = "neutro",
  className = "",
}: {
  children: ReactNode;
  tom?: Tom;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-medium ${TONS[tom]} ${className}`}
    >
      {children}
    </span>
  );
}
