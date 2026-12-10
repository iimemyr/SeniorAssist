"use client";

import { useEffect, useState } from "react";
import { ChevronDown, HandHelping, LifeBuoy, Megaphone, RefreshCw, Search, Sparkles } from "lucide-react";
import type { Announcement } from "@/lib/models";
import { useAnnouncements } from "@/lib/portalData";
import { formatLongDate } from "@/lib/format";
import { portalLinks } from "@/lib/site";
import { Alert, Button, EmptyState, LinkButton, PageHeader, Loading } from "@/components/ui";
import { NoticeText } from "@/components/portal/NoticeText";

/** Notices posted in the last week get a "New" badge. */
const newForDays = 7;
/** Older notices shown before "Show older news". */
const firstOlder = 10;

/** "New" in words with a small icon: the page's one marigold moment. */
function NewBadge() {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent px-3 py-0.5 text-base font-bold text-ink">
      <Sparkles aria-hidden className="size-4" />New
    </span>
  );
}

function Posted({ item, isNew }: { item: Announcement; isNew: boolean }) {
  return (
    <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-lg text-ink-muted">
      <span className="inline-flex items-center gap-2">
        <Megaphone aria-hidden className="size-5 shrink-0 text-primary" />
        <span>Posted <time dateTime={item.created_at}>{formatLongDate(item.created_at)}</time></span>
      </span>
      {isNew && <NewBadge />}
    </p>
  );
}

/** "December 2026": the heading each older notice is grouped under. */
function monthOf(value: string) {
  return new Date(value).toLocaleDateString(undefined, { month: "long", year: "numeric" });
}

export default function AnnouncementsPage() {
  const news = useAnnouncements();
  const [showAll, setShowAll] = useState(false);
  // "New" depends on today's date, so it is worked out in the browser after the first render.
  const [now, setNow] = useState<number | null>(null);
  useEffect(() => {
    queueMicrotask(() => setNow(Date.now()));
  }, []);
  const isNew = (item: Announcement) => now !== null && now - new Date(item.created_at).getTime() < newForDays * 86_400_000;

  const [latest, ...older] = news.data;
  const shownOlder = showAll ? older : older.slice(0, firstOlder);
  const months: [string, Announcement[]][] = [];
  for (const item of shownOlder) {
    const month = monthOf(item.created_at);
    const group = months.find(([name]) => name === month);
    if (group) group[1].push(item);
    else months.push([month, [item]]);
  }

  return (
    <>
      <PageHeader title="News" description="Notices from the office. The newest is at the top." />
      {news.error ? (
        <Alert tone="error" title="We could not load the news right now."
          action={<Button variant="secondary" onClick={news.reload} icon={<RefreshCw aria-hidden className="size-5" />}>Try again</Button>} />
      ) : news.loading ? (
        <Loading label="Loading the news…" count={2} />
      ) : !latest ? (
        <EmptyState icon={<Megaphone aria-hidden className="size-8" />} title="No news right now"
          action={<LinkButton href={portalLinks.services} icon={<Search aria-hidden className="size-5" />}>Find a service</LinkButton>}>
          New notices from the office will appear here.
        </EmptyState>
      ) : (
        <div className="max-w-3xl">
          {/* The newest notice, in full. */}
          <article aria-labelledby="latest-title" className="rounded-3xl bg-surface p-6 shadow-sm ring-1 ring-line sm:p-8">
            <Posted item={latest} isNew={isNew(latest)} />
            <h2 id="latest-title" className="mt-3 break-words font-display text-2xl font-semibold sm:text-3xl">{latest.title}</h2>
            <NoticeText text={latest.body} className="mt-3 max-w-prose text-lg" />
          </article>

          {/* Everything before it: date and title only, grouped by month, opened one at a time. */}
          {older.length > 0 && (
            <section aria-labelledby="earlier-heading" className="mt-12">
              <h2 id="earlier-heading" className="font-display text-2xl font-semibold sm:text-3xl">Earlier notices</h2>
              <p className="mt-1 text-lg text-ink-muted">Press a notice to read it.</p>
              <div className="mt-6 space-y-8">
                {months.map(([month, items]) => (
                  <div key={month}>
                    <h3 className="border-b-2 border-line pb-2 font-display text-xl font-semibold">{month}</h3>
                    <ul className="mt-3 space-y-3">
                      {items.map((item) => (
                        <li key={item.id}>
                          <details className="group rounded-2xl bg-surface shadow-sm ring-1 ring-line open:ring-primary">
                            <summary className="flex min-h-16 cursor-pointer list-none items-start gap-4 px-5 py-4 [&::-webkit-details-marker]:hidden">
                              <span className="min-w-0 flex-1">
                                <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-base text-ink-muted">
                                  <time dateTime={item.created_at}>{formatLongDate(item.created_at)}</time>
                                  {isNew(item) && <NewBadge />}
                                </span>
                                <span className="mt-1 block break-words text-xl font-semibold text-ink">{item.title}</span>
                              </span>
                              <span aria-hidden className="mt-1 flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary">
                                <ChevronDown className="size-6 transition-transform group-open:rotate-180" />
                              </span>
                            </summary>
                            <NoticeText text={item.body} className="max-w-prose border-t border-line px-5 pb-5 pt-4 text-lg" />
                          </details>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
              {!showAll && older.length > firstOlder && (
                <Button variant="secondary" className="mt-6" onClick={() => setShowAll(true)}>
                  Show older news ({older.length - firstOlder} more)
                </Button>
              )}
            </section>
          )}
        </div>
      )}

      {/* Never a dead end: a person to ask about any notice. */}
      {!news.loading && (
        <section aria-labelledby="questions-heading" className="mt-12 max-w-3xl rounded-3xl bg-primary-tint p-6 sm:p-8">
          <h2 id="questions-heading" className="font-display text-2xl font-semibold">Questions about a notice?</h2>
          <p className="mt-2 max-w-prose text-lg">Ask the office. Send a request and they will reply in My requests, or read the common questions first.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <LinkButton href={portalLinks.newRequest()} icon={<HandHelping aria-hidden className="size-5" />}>Ask the office</LinkButton>
            <LinkButton href={portalLinks.help} variant="secondary" icon={<LifeBuoy aria-hidden className="size-5" />}>Read common questions</LinkButton>
          </div>
        </section>
      )}
    </>
  );
}
