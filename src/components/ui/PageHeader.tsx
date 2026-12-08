import type { ReactNode } from "react";

/** Page title in the heading font, one plain sentence under it, and an optional main action. */
export function PageHeader({ title, description, action, descriptionFromTablet = false }: {
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
  /** Hide the sentence on phones, where it would push the content off the first screen. */
  descriptionFromTablet?: boolean;
}) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
      <div className="max-w-prose">
        <h1 className="font-display text-3xl font-semibold text-ink sm:text-4xl">{title}</h1>
        {description && <p className={`mt-3 text-lg text-ink-muted ${descriptionFromTablet ? "hidden sm:block" : ""}`}>{description}</p>}
      </div>
      {action}
    </div>
  );
}
