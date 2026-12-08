"use client";

import { useEffect, useState } from "react";
import { Plus, RefreshCw, Search } from "lucide-react";
import { useSession } from "@/lib/useSession";
import { useMyRequests } from "@/lib/portalData";
import { formatLongDateTime, shortReference } from "@/lib/format";
import { portalLinks } from "@/lib/site";
import { Alert, Button, Card, EmptyState, LinkButton, PageHeader, StatusBadge } from "@/components/ui";
import { LoginPrompt } from "@/components/portal/LoginPrompt";

export default function RequestsPage() {
  const { user, loading } = useSession();
  const requests = useMyRequests(user?.id);
  const [justSent, setJustSent] = useState(false);

  // The request form sends people here with ?sent=1 after a successful request.
  useEffect(() => {
    queueMicrotask(() => {
      if (new URLSearchParams(window.location.search).get("sent") === "1") {
        setJustSent(true);
        window.history.replaceState(null, "", portalLinks.requests);
      }
    });
  }, []);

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
      <PageHeader title="My requests" description="Every request you have sent, with its latest status from the office."
        action={<LinkButton href={portalLinks.newRequest()} size="lg" icon={<Plus aria-hidden className="size-6" />}>New request</LinkButton>} />

      {justSent && (
        <Alert tone="success" className="mb-6" title="Your request was sent.">
          The office will review it. Its status below will change as they work on it.
        </Alert>
      )}

      {requests.error ? (
        <Alert tone="error" title="We could not load your requests right now."
          action={<Button variant="secondary" onClick={requests.reload} icon={<RefreshCw aria-hidden className="size-5" />}>Try again</Button>} />
      ) : requests.loading ? (
        <div className="space-y-4">{[0, 1].map((key) => <div key={key} className="h-36 animate-pulse rounded-2xl bg-surface-tint" />)}</div>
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
                <Card>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h2 className="font-display text-2xl font-semibold">{item.service_type}</h2>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-2 text-base text-ink-muted">Sent {formatLongDateTime(item.created_at)} · Reference {shortReference(item.id)}</p>
                  {item.message && <p className="mt-4 max-w-prose whitespace-pre-wrap text-lg">{item.message}</p>}
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </>
  );
}
