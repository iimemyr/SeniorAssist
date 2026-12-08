"use client";

import Link from "next/link";
import { ArrowRight, Plus, RefreshCw, Search } from "lucide-react";
import { useSession } from "@/lib/useSession";
import { useMyRequests } from "@/lib/portalData";
import { formatLongDate, shortReference } from "@/lib/format";
import { portalLinks } from "@/lib/site";
import { Alert, Button, EmptyState, LinkButton, PageHeader, StatusBadge } from "@/components/ui";
import { LoginPrompt } from "@/components/portal/LoginPrompt";
import { RequestProgressBar } from "@/components/portal/RequestTracker";

export default function RequestsPage() {
  const { user, loading } = useSession();
  const requests = useMyRequests(user?.id);

  if (loading) return <PageHeader title="My requests" description="Loading…" />;
  if (!user) {
    return (
      <>
        <PageHeader title="My requests" />
        <LoginPrompt title="Please log in to see your requests">After you log in, you can ask for help and follow each request here.</LoginPrompt>
      </>
    );
  }

  return (
    <>
      <PageHeader title="My requests" description="Every request you have sent. Press one to see its progress."
        action={<LinkButton href={portalLinks.newRequest()} size="lg" icon={<Plus aria-hidden className="size-6" />}>New request</LinkButton>} />

      {requests.error ? (
        <Alert tone="error" title="We could not load your requests right now."
          action={<Button variant="secondary" onClick={requests.reload} icon={<RefreshCw aria-hidden className="size-5" />}>Try again</Button>} />
      ) : requests.loading ? (
        <div className="space-y-4">{[0, 1].map((key) => <div key={key} className="h-44 animate-pulse rounded-2xl bg-surface-tint" />)}</div>
      ) : requests.data.length === 0 ? (
        <EmptyState title="You have no requests yet"
          action={<LinkButton href={portalLinks.services} icon={<Search aria-hidden className="size-5" />}>Find a service</LinkButton>}>
          Choose a service, then press “Ask for help with this”.
        </EmptyState>
      ) : (
        <>
          <div className="mb-4 flex justify-end">
            <Button variant="secondary" onClick={requests.reload} icon={<RefreshCw aria-hidden className="size-5" />}>Check for updates</Button>
          </div>
          <ul className="space-y-4">
            {requests.data.map((item) => (
              <li key={item.id}>
                <article className="relative rounded-3xl bg-surface p-6 shadow-sm ring-1 ring-line transition-colors hover:bg-primary-tint/50 hover:ring-primary sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl font-semibold">
                        <Link href={`${portalLinks.requests}/${encodeURIComponent(String(item.id))}`} className="after:absolute after:inset-0 after:rounded-3xl">
                          {item.service_type}
                        </Link>
                      </h2>
                      <p className="mt-1 text-base text-ink-muted">Sent {formatLongDate(item.created_at)} · Reference {shortReference(item.id)}</p>
                    </div>
                    <StatusBadge status={item.status} />
                  </div>
                  <div className="mt-5 max-w-xl"><RequestProgressBar status={item.status} /></div>
                  <span aria-hidden className="mt-5 inline-flex items-center gap-2 text-lg font-semibold text-primary">
                    See progress<ArrowRight className="size-5" />
                  </span>
                </article>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
