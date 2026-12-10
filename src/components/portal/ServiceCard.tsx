"use client";

import Link from "next/link";
import { ArrowRight, Building2, ClipboardCheck, Star } from "lucide-react";
import type { Service } from "@/lib/models";
import { portalLinks } from "@/lib/site";
import { Button } from "@/components/ui";

/** "Save" / "Saved" in words, with a star that fills in when saved. */
export function SaveButton({ saved, onClick, label, onDark = false }: { saved: boolean; onClick: () => void; label?: string; onDark?: boolean }) {
  return (
    <Button variant={onDark ? "onDark" : "secondary"} onClick={onClick} aria-pressed={saved}
      aria-label={label ? `${saved ? "Saved" : "Save"}: ${label}` : undefined}
      className="relative z-10"
      icon={<Star aria-hidden className={`size-5 ${saved ? "fill-primary text-primary" : ""}`} />}>
      {saved ? "Saved" : "Save"}
    </Button>
  );
}

/**
 * A service, laid out as a wide row: a big icon beside the name, then the two facts people look for
 * first (how many things to bring, and where to ask). The whole card opens the service; Save works on its own.
 */
export function ServiceCard({ item, saved, onToggleSave, headingLevel = "h3", showCategory = true }: {
  item: Service;
  saved: boolean;
  onToggleSave: () => void;
  headingLevel?: "h2" | "h3";
  /** Off where the cards already sit under their topic's heading. */
  showCategory?: boolean;
}) {
  const Heading = headingLevel;
  const href = portalLinks.service(item.id);
  const toBring = item.requirements.length;

  return (
    // Phones: the icon sits beside the name and everything else uses the full width.
    // Wider screens: the icon gets its own column.
    <article className="group relative grid h-full grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_1fr] gap-x-4 rounded-3xl bg-surface p-5 shadow-sm ring-1 ring-line transition-[box-shadow,transform] duration-200 ease-out hover:-translate-y-0.5 hover:shadow-[0_14px_30px_-16px_rgb(11_70_66/0.45)] hover:ring-primary sm:gap-x-5 sm:p-6">
      <span aria-hidden className="flex size-14 shrink-0 items-center justify-center self-start rounded-2xl bg-primary-tint text-3xl transition-colors group-hover:bg-accent-tint sm:row-span-2 sm:size-16 sm:text-4xl">
        {item.icon}
      </span>

      <div className="min-w-0 self-center sm:self-start">
        <Heading className="hyphens-auto break-words font-display text-xl font-semibold text-ink sm:text-2xl">
          {/* The ::after layer stretches this link over the whole card. */}
          <Link href={href} className="after:absolute after:inset-0 after:rounded-3xl">{item.title}</Link>
        </Heading>
        {showCategory && <p className="mt-0.5 text-base font-semibold text-primary">{item.category}</p>}
      </div>

      <div className="col-span-2 flex min-w-0 flex-col sm:col-span-1 sm:col-start-2">
        <p className="mt-3 line-clamp-3 text-lg text-ink-muted sm:mt-2">{item.description}</p>

        <ul className="mt-3 space-y-1 text-base text-ink">
          {toBring > 0 && (
            <li className="flex items-center gap-2">
              <ClipboardCheck aria-hidden className="size-5 shrink-0 text-primary" />
              {toBring === 1 ? "1 thing to bring" : `${toBring} things to bring`}
            </li>
          )}
          {item.office && (
            <li className="flex items-start gap-2">
              <Building2 aria-hidden className="mt-0.5 size-5 shrink-0 text-primary" />
              <span className="min-w-0">{item.office}</span>
            </li>
          )}
        </ul>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 pt-5">
          <span aria-hidden className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-primary px-5 text-lg font-semibold text-white transition-colors group-hover:bg-primary-strong">
            Read more<ArrowRight className="size-5 transition-transform duration-200 group-hover:translate-x-0.5" />
          </span>
          <SaveButton saved={saved} onClick={onToggleSave} label={item.title} />
        </div>
      </div>
    </article>
  );
}

/** Two wide cards side by side from tablet width; one per row on phones. */
export function ServiceGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-4 md:grid-cols-2 md:gap-5">{children}</div>;
}
