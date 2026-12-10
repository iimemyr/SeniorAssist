"use client";

import Link from "next/link";
import { ArrowRight, MessageSquareText, Plus, RefreshCw, Search } from "lucide-react";
import { useSession } from "@/lib/useSession";
import { useMyRequests } from "@/lib/portalData";
import { formatLongDate, shortReference } from "@/lib/format";
import { portalLinks } from "@/lib/site";
import { Alert, Button, EmptyState, LinkButton, PageHeader, StatusBadge, Loading } from "@/components/ui";
import { LoginPrompt } from "@/components/portal/LoginPrompt";
import { RequestProgressBar } from "@/components/portal/RequestTracker";
import { CheckForUpdates } from "@/components/portal/CheckForUpdates";
import { seniorStatusLabel } from "@/lib/models";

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
      {/* With no requests yet, the empty box below holds the one next step; no second green button up here. */}
      <PageHeader title="My requests"
        description={requests.data.length > 0 ? "Every request sent from this account. Press one to see where it is." : undefined}
        action={requests.data.length > 0 ? <LinkButton href={portalLinks.newRequest()} size="lg" icon={<Plus aria-hidden className="size-6" />}>New request</LinkButton> : undefined} />

      {requests.error && requests.data.length === 0 ? (
        <Alert tone="error" title="We could not load your requests right now."
          action={<Button variant="secondary" onClick={requests.reload} icon={<RefreshCw aria-hidden className="size-5" />}>Try again</Button>} />
      ) : requests.loading ? (
        <Loading label="Loading your requests…" count={2} />
      ) : requests.data.length === 0 ? (
        <EmptyState title="You have no requests yet"
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <LinkButton href={portalLinks.services} size="lg" icon={<Search aria-hidden className="size-6" />}>Find a service</LinkButton>
              <LinkButton href={portalLinks.newRequest()} variant="secondary" size="lg" icon={<Plus aria-hidden className="size-6" />}>Start a request</LinkButton>
            </div>
          }>
          Read a service first to see what to bring, or start a help request now so the office can guide you with your Senior Citizen ID or other needs.
        </EmptyState>
      ) : (
        <>
          <div className="mb-4"><CheckForUpdates data={requests} /></div>
          <ul className="space-y-4">
            {requests.data.map((item) => (
              <li key={item.id}>
                <article className="relative rounded-3xl bg-surface p-6 shadow-sm ring-1 ring-line transition-colors hover:bg-primary-tint/50 hover:ring-primary sm:p-7">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl font-semibold">
                        <Link href={`${portalLinks.requests}/${encodeURIComponent(String(item.id))}`} className="after:absolute after:inset-0 after:rounded-3xl">
                          {item.service_type}
                          <span className="sr-only">, {seniorStatusLabel[item.status]}</span>
                        </Link>
                      </h2>
                      <p className="mt-1 text-base text-ink-muted">Sent {formatLongDate(item.created_at)} · Reference {shortReference(item.id)}</p>
                    </div>
                    <StatusBadge status={item.status} forSenior />
                  </div>
                  {item.staff_reply?.trim() && (
                    <p className="mt-4 inline-flex items-center gap-2 rounded-xl bg-primary-tint px-3.5 py-2 text-base font-semibold text-primary-strong">
                      <MessageSquareText aria-hidden className="size-5 shrink-0" />Reply from the office
                    </p>
                  )}
                  <div className="mt-5 max-w-xl"><RequestProgressBar status={item.status} /></div>
                  <span aria-hidden className="mt-5 inline-flex items-center gap-2 text-lg font-semibold text-primary">
                    See this request<ArrowRight className="size-5" />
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
