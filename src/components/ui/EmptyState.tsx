import { Inbox } from "lucide-react";
import type { ReactNode } from "react";

/** A small, calm picture made of soft shapes around the icon. Decorative only. */
function Spot({ icon }: { icon: ReactNode }) {
  return (
    <div aria-hidden className="relative flex size-28 items-center justify-center">
      <span className="absolute inset-2 rotate-6 rounded-[2rem] bg-primary-tint" />
      <span className="absolute -right-1 top-1 size-6 rounded-full bg-accent" />
      <span className="absolute -left-1 bottom-2 size-4 rounded-full border-[3px] border-primary/40" />
      <span className="absolute bottom-0 right-4 size-2.5 rounded-full bg-primary/30" />
      <span className="relative flex size-16 items-center justify-center rounded-2xl bg-surface text-primary shadow-sm ring-1 ring-line [&>svg]:size-9">
        {icon}
      </span>
    </div>
  );
}

/** Shown when a list is empty: a gentle picture, one sentence, and the next useful step. */
export function EmptyState({ icon, title, children, action }: { icon?: ReactNode; title: ReactNode; children?: ReactNode; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center rounded-3xl bg-surface px-6 py-12 text-center shadow-sm ring-1 ring-line">
      <Spot icon={icon ?? <Inbox aria-hidden />} />
      <p className="mt-5 font-display text-2xl font-semibold text-ink">{title}</p>
      {children && <p className="mt-2 max-w-prose text-lg text-ink-muted">{children}</p>}
      {action && <div className="mt-7">{action}</div>}
    </div>
  );
}
