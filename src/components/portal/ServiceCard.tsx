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

/** A service tile. The whole card opens the service; the Save button works on its own. */
export function ServiceCard({ item, saved, onToggleSave, headingLevel = "h3" }: { item: Service; saved: boolean; onToggleSave: () => void; headingLevel?: "h2" | "h3" }) {
  const Heading = headingLevel;
  const href = portalLinks.service(item.id);
  return (
    <article className="relative flex flex-col rounded-3xl bg-surface p-6 shadow-sm ring-1 ring-line transition-colors hover:bg-primary-tint/50 hover:ring-primary">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <span aria-hidden className="flex size-16 items-center justify-center rounded-2xl bg-primary-tint text-4xl">{item.icon}</span>
        <SaveButton saved={saved} onClick={onToggleSave} label={item.title} />
      </div>
      <p className="mt-5 text-base font-semibold text-primary">{item.category}</p>
      <Heading className="mt-1 font-display text-2xl font-semibold text-ink">
        {/* The ::after layer stretches this link over the whole card. */}
        <Link href={href} className="after:absolute after:inset-0 after:rounded-3xl">{item.title}</Link>
      </Heading>
      <p className="mt-2 flex-1 text-lg text-ink-muted">{item.description}</p>
      <span aria-hidden className="mt-6 inline-flex min-h-12 items-center gap-2 self-start rounded-xl bg-primary px-5 text-lg font-semibold text-white">
        Read more<ArrowRight className="size-5" />
      </span>
    </article>
  );
}

/** Grid that gives fewer, wider cards as the text gets bigger. */
export function ServiceGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-5">{children}</div>;
}
