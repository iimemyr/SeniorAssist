import type { ReactNode } from "react";

/** Admin page title: compact, factual, with room for the main action on the right. */
export function AdminPageHeader({ title, description, action }: { title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
      <div>
        <h1 className="font-display text-3xl font-semibold">{title}</h1>
        {description && <p className="mt-1 text-ink-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/** Wrapper that lets wide tables scroll sideways on small screens instead of squeezing. */
export function TableFrame({ children }: { children: ReactNode }) {
  return <div className="overflow-x-auto rounded-2xl bg-surface shadow-sm ring-1 ring-line">{children}</div>;
}

export const th = "sticky top-0 bg-surface-tint px-4 py-3 text-left text-sm font-bold text-ink-muted";
export const td = "border-t border-line px-4 py-3 align-middle";
