"use client";

import Link from "next/link";
import { ArrowRight, Star } from "lucide-react";
import type { Service } from "@/lib/models";
import { portalLinks } from "@/lib/site";
import { Button } from "@/components/ui";

/** "Save" / "Saved" in words, with a star that fills in when saved. */
export function SaveButton({ saved, onClick, label }: { saved: boolean; onClick: () => void; label?: string }) {
  return (
    <Button variant="secondary" onClick={onClick} aria-pressed={saved}
      aria-label={label ? `${saved ? "Saved" : "Save"}: ${label}` : undefined}
      className="relative z-10"
      icon={<Star aria-hidden className={`size-5 ${saved ? "fill-accent text-accent-strong" : ""}`} />}>
      {saved ? "Saved" : "Save"}
    </Button>
  );
}

/**
 * A service tile. The whole card opens the service; the Save button works on its own.
 * On phones it is a short row (icon beside the name) so several services fit on one screen.
 */
export function ServiceCard({ item, saved, onToggleSave, headingLevel = "h3" }: { item: Service; saved: boolean; onToggleSave: () => void; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const href = portalLinks.service(item.id);
  return (
    <article className="relative grid grid-cols-[auto_minmax(0,1fr)] content-start gap-x-4 rounded-3xl bg-surface p-4 shadow-sm ring-1 ring-line transition-colors hover:bg-primary-tint/50 hover:ring-primary sm:flex sm:flex-col sm:p-6">
      <span aria-hidden className="flex size-12 items-center justify-center rounded-2xl bg-primary-tint text-2xl sm:size-16 sm:text-4xl">{item.icon}</span>
      <div className="min-w-0 sm:mt-5 sm:flex-1">
        <p className="hidden text-base font-semibold text-primary sm:block">{item.category}</p>
        <Heading className="hyphens-auto break-words font-display text-xl font-semibold text-ink sm:mt-1 sm:text-2xl">
          {/* The ::after layer stretches this link over the whole card. */}
          <Link href={href} className="after:absolute after:inset-0 after:rounded-3xl">{item.title}</Link>
        </Heading>
        <p className="mt-1 line-clamp-2 text-base text-ink-muted sm:mt-2 sm:line-clamp-none sm:text-lg">{item.description}</p>
      </div>
      <div className="col-span-2 mt-3 flex flex-wrap items-center justify-between gap-2 sm:mt-6 sm:gap-3">
        <span aria-hidden className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-4 text-lg font-semibold text-white sm:px-5">
          Read more<ArrowRight className="size-5" />
        </span>
        <div className="sm:absolute sm:right-6 sm:top-6">
          <SaveButton saved={saved} onClick={onToggleSave} label={item.title} />
        </div>
      </div>
    </article>
  );
}

/** Grid that gives fewer, wider cards as the text gets bigger. */
export function ServiceGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-3 sm:gap-5">{children}</div>;
}
