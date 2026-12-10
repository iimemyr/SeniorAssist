/**
 * Loading placeholder: always says in words what is loading, with soft grey shapes
 * where the content will appear (never a spinner on its own).
 */
export function Loading({ label, count = 1, height = "h-44", layout = "list" }: {
  label: string;
  count?: number;
  height?: string;
  layout?: "list" | "grid" | "row";
}) {
  const container =
    layout === "grid" ? "grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-5" :
    layout === "row" ? "grid gap-5 md:grid-cols-2 lg:grid-cols-3" :
    "space-y-4";
  return (
    <div role="status" aria-live="polite">
      <p className="mb-4 flex items-center gap-3 text-lg text-ink-muted">
        <span aria-hidden className="flex gap-1">
          {[0, 1, 2].map((dot) => (
            <span key={dot} className="size-2.5 animate-bounce rounded-full bg-primary" style={{ animationDelay: `${dot * 150}ms` }} />
          ))}
        </span>
        {label}
      </p>
      <div aria-hidden className={container}>
        {Array.from({ length: count }, (_, index) => (
          <div key={index} className={`${height} animate-pulse rounded-3xl bg-surface-tint`} />
        ))}
      </div>
    </div>
  );
}
