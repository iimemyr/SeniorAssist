"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, CircleCheck, ClipboardList, History, LayoutGrid, Megaphone, RefreshCw, UserCog } from "lucide-react";
import { useActivity, useAdminAnnouncements, useAdminRequests, type Activity } from "@/lib/adminData";
import { useServices } from "@/lib/portalData";
import { formatShortDateTime, shortReference } from "@/lib/format";
import { useSession } from "@/lib/useSession";
import { Alert, Button, LinkButton, StatusBadge } from "@/components/ui";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

const weekMs = 7 * 24 * 60 * 60 * 1000;

const activityIcon: Record<Activity["item_type"], typeof ClipboardList> = {
  request: ClipboardList,
  service: LayoutGrid,
  announcement: Megaphone,
  user: UserCog,
};

/** Where an activity entry leads: the item itself while it still exists, otherwise its list. */
function activityHref(item: Activity) {
  if (item.action.startsWith("removed")) return item.item_type === "service" ? "/admin/services" : "/admin/announcements";
  switch (item.item_type) {
    case "request": return `/admin/requests/${encodeURIComponent(item.item_id)}`;
    case "service": return `/admin/services/${encodeURIComponent(item.item_id)}`;
    case "announcement": return `/admin/announcements/${encodeURIComponent(item.item_id)}`;
    default: return "/admin/users";
  }
}

export default function AdminOverviewPage() {
  const { user } = useSession();
  const requests = useAdminRequests();
  const services = useServices();
  const news = useAdminAnnouncements();
  const activity = useActivity(8);
  const [now, setNow] = useState<number | null>(null);

  // Read the clock once in the browser (not during render) for the "last 7 days" count.
  useEffect(() => {
    queueMicrotask(() => setNow(Date.now()));
  }, []);

  const pending = requests.data.filter((item) => item.status === "pending");
  // Oldest waiting first: these have waited longest.
  const needsAttention = [...pending].sort((a, b) => a.created_at.localeCompare(b.created_at)).slice(0, 5);
  const thisWeek = now === null ? 0 : requests.data.filter((item) => now - new Date(item.created_at).getTime() < weekMs).length;
  const incompleteServices = services.data.filter((item) => item.details.length === 0 || item.requirements.length === 0).length;
  const firstName = (user?.user_metadata?.full_name as string | undefined)?.trim().split(/\s+/)[0];

  const stats = [
    { label: "Waiting for review", value: pending.length, href: "/admin/requests?status=pending", tone: "bg-status-pending-bg text-status-pending" },
    { label: "In review", value: requests.data.filter((item) => item.status === "in_review").length, href: "/admin/requests?status=in_review", tone: "bg-status-review-bg text-status-review" },
    { label: "New in the last 7 days", value: thisWeek, href: "/admin/requests", tone: "bg-primary-tint text-primary" },
    { label: "Published news", value: news.data.filter((item) => item.published).length, href: "/admin/announcements", tone: "bg-accent-tint text-accent-strong" },
  ];

  return (
    <>
      <AdminPageHeader title={firstName ? `Good day, ${firstName}` : "Overview"} description="What needs your attention today."
        action={<Button variant="secondary" onClick={() => { requests.reload(); services.reload(); news.reload(); }} icon={<RefreshCw aria-hidden className="size-5" />}>Refresh</Button>} />

      {(requests.error || services.error || news.error) && (
        <Alert tone="error" className="mb-6" title="Some information could not be loaded." action={<Button variant="secondary" onClick={() => { requests.reload(); services.reload(); news.reload(); }}>Try again</Button>} />
      )}

      <ul className="mb-8 grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-4">
        {stats.map((stat) => (
          <li key={stat.label}>
            <Link href={stat.href} className="block h-full rounded-2xl bg-surface p-5 shadow-sm ring-1 ring-line transition-colors hover:ring-primary">
              <span className="block text-ink-muted">{stat.label}</span>
              <span className={`mt-2 inline-block min-w-14 rounded-xl px-3 py-1 text-center font-display text-4xl font-semibold ${stat.tone}`}>
                {requests.loading ? "…" : stat.value}
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <section aria-labelledby="attention-heading" className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <h2 id="attention-heading" className="font-display text-2xl font-semibold">Needs attention</h2>
            <LinkButton href="/admin/requests?status=pending" variant="secondary">All waiting requests</LinkButton>
          </div>
          {requests.loading ? (
            <p className="text-ink-muted">Loading…</p>
          ) : needsAttention.length === 0 ? (
            <p className="flex items-center gap-2 text-lg"><CircleCheck aria-hidden className="size-6 text-status-approved" />No requests are waiting. Well done.</p>
          ) : (
            <>
              <p className="mb-3 text-ink-muted">Oldest first — these have waited the longest.</p>
              <ul className="divide-y divide-line">
                {needsAttention.map((item) => (
                  <li key={item.id}>
                    <Link href={`/admin/requests/${encodeURIComponent(String(item.id))}`}
                      className="flex flex-wrap items-center justify-between gap-3 rounded-xl px-2 py-3 hover:bg-primary-tint">
                      <span className="min-w-0">
                        <span className="block font-bold">{item.service_type}</span>
                        <span className="block text-ink-muted">{item.full_name} · {shortReference(item.id)} · sent {formatShortDateTime(item.created_at)}</span>
                      </span>
                      <span className="flex items-center gap-3"><StatusBadge status={item.status} /><ArrowRight aria-hidden className="size-5 text-primary" /></span>
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section aria-labelledby="shortcuts-heading" className="space-y-4">
          <h2 id="shortcuts-heading" className="sr-only">Shortcuts</h2>
          {incompleteServices > 0 && (
            <Alert tone="warning" title={`${incompleteServices} ${incompleteServices === 1 ? "service is" : "services are"} missing details`}
              action={<LinkButton href="/admin/services" variant="secondary">Fix services</LinkButton>}>
              Seniors see “The office has not listed… yet” until “What this service offers” and “What to bring” are filled in.
            </Alert>
          )}
          {[
            { href: "/admin/requests", label: "All requests", detail: `${requests.data.length} in total`, icon: ClipboardList },
            { href: "/admin/services/new", label: "Add a service", detail: `${services.data.length} services now`, icon: LayoutGrid },
            { href: "/admin/announcements/new", label: "Write news", detail: "Draft or publish an announcement", icon: Megaphone },
          ].map((link) => (
            <Link key={link.href} href={link.href} className="flex items-center gap-4 rounded-2xl bg-surface p-5 shadow-sm ring-1 ring-line transition-colors hover:bg-primary-tint hover:ring-primary">
              <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary"><link.icon className="size-6" /></span>
              <span>
                <span className="block text-lg font-bold">{link.label}</span>
                <span className="block text-ink-muted">{link.detail}</span>
              </span>
            </Link>
          ))}
        </section>
      </div>

      {/* Management activity: who changed what, and when. Recorded by the database, so nothing is missed. */}
      <section aria-labelledby="activity-heading" className="mt-6 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <h2 id="activity-heading" className="flex items-center gap-2 font-display text-2xl font-semibold">
            <History aria-hidden className="size-6 text-primary" />Recent activity
          </h2>
          <Button variant="secondary" onClick={activity.reload} disabled={activity.refreshing} icon={<RefreshCw aria-hidden className="size-5" />}>
            {activity.refreshing ? "Checking…" : "Refresh"}
          </Button>
        </div>
        {activity.loading ? (
          <p role="status" className="text-ink-muted">Loading…</p>
        ) : activity.data.missing ? (
          <Alert tone="info" title="Activity is not being recorded yet">
            Run the file supabase/migrations/202612100004_admin_activity_log.sql in the Supabase SQL editor to start recording changes.
          </Alert>
        ) : activity.error ? (
          <Alert tone="error" title="Could not load recent activity." action={<Button variant="secondary" onClick={activity.reload}>Try again</Button>} />
        ) : activity.data.items.length === 0 ? (
          <p className="text-lg text-ink-muted">No changes yet. Status changes, services, news and role changes will appear here.</p>
        ) : (
          <ol className="divide-y divide-line">
            {activity.data.items.map((item) => {
              const Icon = activityIcon[item.item_type] ?? ClipboardList;
              return (
                <li key={item.id}>
                  <Link href={activityHref(item)} className="flex items-start gap-3 rounded-xl px-2 py-3 hover:bg-primary-tint">
                    <span aria-hidden className="mt-0.5 flex size-9 shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary"><Icon className="size-5" /></span>
                    <span className="min-w-0 flex-1">
                      <span className="block"><strong>{item.actor_name}</strong> {item.action}: <span className="break-words font-semibold">{item.item_label}</span>
                        {item.item_type === "request" && <span className="text-ink-muted"> ({shortReference(item.item_id)})</span>}
                      </span>
                      <span className="block text-ink-muted">
                        <time dateTime={item.created_at}>{formatShortDateTime(item.created_at)}</time>{item.detail && ` · ${item.detail}`}
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        )}
      </section>
    </>
  );
}
