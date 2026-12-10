"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, CircleCheck, MessageSquareText, RefreshCw } from "lucide-react";
import { useSession } from "@/lib/useSession";
import { useMyRequest } from "@/lib/portalData";
import { formatLongDateTime, shortReference } from "@/lib/format";
import { nextStepText } from "@/lib/requestStatus";
import { portalLinks } from "@/lib/site";
import { Alert, Button, Card, EmptyState, LinkButton, PageHeader, StatusBadge, Loading } from "@/components/ui";
import { LoginPrompt } from "@/components/portal/LoginPrompt";
import { RequestTracker } from "@/components/portal/RequestTracker";
import { AskAPerson } from "@/components/portal/AskAPerson";
import { CheckForUpdates } from "@/components/portal/CheckForUpdates";

export default function RequestDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { user, loading } = useSession();
  const request = useMyRequest(id, user?.id);
  const [justSent, setJustSent] = useState(false);

  // The form sends people here with ?sent=1. Show the confirmation once, then tidy the address.
  useEffect(() => {
    queueMicrotask(() => {
      if (new URLSearchParams(window.location.search).get("sent") === "1") {
        setJustSent(true);
        window.history.replaceState(null, "", window.location.pathname);
      }
    });
  }, []);

  const back = (
    <Link href={portalLinks.requests} className="mb-6 inline-flex min-h-12 items-center gap-2 rounded-xl px-2 text-lg font-semibold text-primary underline underline-offset-4 print:hidden">
      <ArrowLeft aria-hidden className="size-5" />Back to my requests
    </Link>
  );

  if (loading) return <>{back}<Loading label="Loading…" height="h-96" /></>;
  if (!user) return <>{back}<PageHeader title="Your request" /><LoginPrompt title="Please log in to see this request">Your requests are private. Log in with the account you used to send it.</LoginPrompt></>;
  if (request.loading) return <>{back}<Loading label="Loading your request…" height="h-96" /></>;
  if (request.error && !request.data) {
    return <>{back}<PageHeader title="Your request" /><Alert tone="error" title="We could not load this request right now."
      action={<Button variant="secondary" onClick={request.reload} icon={<RefreshCw aria-hidden className="size-5" />}>Try again</Button>}>
      This is usually a connection problem. Please try again in a moment.
    </Alert></>;
  }
  const item = request.data;
  if (!item) {
    return <>{back}<PageHeader title="Your request" /><EmptyState title="We could not find this request"
      action={<LinkButton href={portalLinks.requests}>See my requests</LinkButton>}>
      The link may be mistyped or old, or the request may belong to a different account.
    </EmptyState></>;
  }

  const reference = shortReference(item.id);
  const declined = item.status === "declined";
  const contact = (
    <AskAPerson headingId="help-heading" title={declined ? "Ask the office why" : "Questions about this request?"}>
      Give them your reference number, <strong className="text-ink">{reference}</strong>. Call the office or NCSC, or send a new general question if you need something else.
    </AskAPerson>
  );

  return (
    <>
      {back}

      {justSent ? (
        <section aria-labelledby="sent-heading" className="mb-8 rounded-3xl bg-status-approved-bg p-8 text-status-approved lg:p-10">
          <CircleCheck aria-hidden className="size-16" />
          <h1 id="sent-heading" className="mt-4 font-display text-4xl font-semibold lg:text-5xl">Your request was sent</h1>
          <p className="mt-4 max-w-prose text-xl text-ink">
            Thank you. The office will look at your request for <strong>{item.service_type}</strong>. You can come back to this page at any time to see how it is going.
          </p>
          <div className="mt-6 inline-block rounded-2xl bg-surface px-6 py-4 text-ink ring-1 ring-line">
            <p className="text-base text-ink-muted">Your reference number</p>
            <p className="font-display text-4xl font-semibold tracking-wide">{reference}</p>
            <p className="mt-1 text-base text-ink-muted">Write it down in case you call the office.</p>
          </div>
        </section>
      ) : (
        <header className="mb-8 flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="text-lg text-ink-muted">Reference {reference}</p>
            <h1 className="break-words font-display text-4xl font-semibold lg:text-5xl">{item.service_type}</h1>
          </div>
          <StatusBadge status={item.status} forSenior className="text-lg" />
        </header>
      )}

      {/* A declined request's most useful next step is a person, so it comes first. */}
      {declined && <div className="mb-6">{contact}</div>}

      {item.staff_reply?.trim() && (
        <section aria-labelledby="office-reply-heading" className="mb-6 rounded-3xl border-2 border-primary bg-primary-tint p-6 sm:p-7">
          <div className="flex items-start gap-4">
            <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary text-white">
              <MessageSquareText className="size-6" />
            </span>
            <div className="min-w-0 flex-1">
              <h2 id="office-reply-heading" className="font-display text-2xl font-semibold text-ink">Reply from the office</h2>
              {item.replied_at && (
                <p className="mt-1 text-base text-ink-muted">Updated {formatLongDateTime(item.replied_at)}</p>
              )}
              <p className="mt-3 max-w-prose whitespace-pre-wrap break-words text-xl text-ink">{item.staff_reply}</p>
            </div>
          </div>
        </section>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        {/* Phones: what happens next first, then the steps. Laptops: side by side. */}
        <Card className="p-7 lg:order-2">
          <h2 className="font-display text-2xl font-semibold">What happens next</h2>
          <p className="mt-3 text-xl">{nextStepText[item.status]}</p>
          <div className="mt-5 print:hidden"><CheckForUpdates data={request} /></div>
        </Card>

        <Card className="p-7 lg:order-1 lg:row-span-2">
          <h2 className="font-display text-2xl font-semibold">Progress</h2>
          <div className="mt-6"><RequestTracker status={item.status} /></div>
        </Card>

        <Card className="p-7 lg:order-3">
          <h2 className="font-display text-2xl font-semibold">What you sent</h2>
          <dl className="mt-4 space-y-4 text-lg">
            <div><dt className="text-base font-semibold text-ink-muted">Sent on</dt><dd>{formatLongDateTime(item.created_at)}</dd></div>
            <div><dt className="text-base font-semibold text-ink-muted">Service</dt><dd className="break-words">
              {item.service_id
                ? <Link href={portalLinks.service(item.service_id)} className="font-semibold text-primary underline underline-offset-4">{item.service_type}</Link>
                : item.service_type}
            </dd></div>
            <div><dt className="text-base font-semibold text-ink-muted">Name</dt><dd>{item.full_name}</dd></div>
            <div><dt className="text-base font-semibold text-ink-muted">Phone number</dt><dd>{item.contact_number || "Not given"}</dd></div>
            <div><dt className="text-base font-semibold text-ink-muted">More details</dt><dd className="whitespace-pre-wrap break-words">{item.message || "Nothing added"}</dd></div>
          </dl>
        </Card>
      </div>

      {!declined && <div className="mt-6">{contact}</div>}
    </>
  );
}
