import { Inbox } from "lucide-react";
import type { ReactNode } from "react";

/** Shown when a list is empty: a large icon, one sentence, and the next useful step. */
export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-2xl bg-surface px-6 py-10 text-center shadow-sm ring-1 ring-line">
      <div className="flex size-16 items-center justify-center rounded-full bg-primary-tint text-primary">
        {icon ?? <Inbox aria-hidden className="size-8" />}
      </div>
      <p className="mt-4 font-display text-2xl font-semibold text-ink">{title}</p>
      {children && <p className="mt-2 max-w-prose text-lg text-ink-muted">{children}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
