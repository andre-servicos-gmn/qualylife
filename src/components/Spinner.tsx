export function Spinner({ size = 16 }: { size?: number }) {
  return (
    <span
      role="status"
      aria-label="Carregando"
      className="inline-block animate-[spin_0.7s_linear_infinite] rounded-full border-2 border-border border-t-brand-soft"
      style={{ width: size, height: size }}
    />
  );
}

/** Bloco de carregamento com shimmer discreto. */
export function Shimmer({
  className = "",
  height = 16,
}: {
  className?: string;
  height?: number | string;
}) {
  return (
    <div
      className={`shimmer rounded-md ${className}`}
      style={{ height }}
      aria-hidden="true"
    />
  );
}
