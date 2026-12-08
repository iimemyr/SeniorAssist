"use client";

import { Megaphone, RefreshCw } from "lucide-react";
import { useAnnouncements } from "@/lib/portalData";
import { formatLongDate } from "@/lib/format";
import { Alert, Button, EmptyState, PageHeader } from "@/components/ui";

export default function AnnouncementsPage() {
  const news = useAnnouncements();

  return (
    <>
      <PageHeader title="News" description="Announcements from the office, newest first." />
      {news.error ? (
        <Alert tone="error" title="We could not load the news right now."
          action={<Button variant="secondary" onClick={news.reload} icon={<RefreshCw aria-hidden className="size-5" />}>Try again</Button>} />
      ) : news.loading ? (
        <div className="space-y-5">{[0, 1].map((key) => <div key={key} className="h-44 animate-pulse rounded-3xl bg-surface-tint" />)}</div>
      ) : news.data.length === 0 ? (
        <EmptyState icon={<Megaphone aria-hidden className="size-8" />} title="No news right now">New announcements from the office will appear here.</EmptyState>
      ) : (
        <ul className="space-y-5">
          {news.data.map((item) => (
            <li key={item.id}>
              <article className="rounded-3xl bg-surface p-7 shadow-sm ring-1 ring-line sm:p-8">
                <p className="flex items-center gap-2 text-lg text-ink-muted">
                  <Megaphone aria-hidden className="size-5 text-accent-strong" />
                  <time dateTime={item.created_at}>{formatLongDate(item.created_at)}</time>
                </p>
                <h2 className="mt-2 font-display text-3xl font-semibold">{item.title}</h2>
                <p className="mt-3 max-w-prose whitespace-pre-wrap text-lg">{item.body}</p>
              </article>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
