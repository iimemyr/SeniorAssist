import type { ReactNode } from "react";

/** Page title in the heading font, one plain sentence under it, and an optional main action. */
export function PageHeader({ title, description, action }: { title: ReactNode; description?: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <div className="max-w-prose">
        <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">{title}</h1>
        {description && <p className="mt-3 text-lg text-ink-muted">{description}</p>}
      </div>
      {action}
    </div>
  );
}
