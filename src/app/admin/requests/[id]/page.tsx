"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Mail, MessageSquareText, Phone, Save } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAdminRequest } from "@/lib/adminData";
import { requestStatuses, statusLabel, type RequestStatus } from "@/lib/models";
import { formatLongDateTime, shortReference } from "@/lib/format";
import { nextStepText } from "@/lib/requestStatus";
import { Alert, Button, Card, StatusBadge, Loading, TextAreaField } from "@/components/ui";
import { RequestTracker } from "@/components/portal/RequestTracker";
import { useAdmin } from "@/components/admin/AdminProvider";

const statusHelp: Record<RequestStatus, string> = {
  pending: "Not looked at yet.",
  in_review: "You are working on it.",
  approved: "Approved; next steps to follow.",
  completed: "Finished.",
  declined: "Cannot be approved.",
};

export default function AdminRequestPage() {
  const { id } = useParams<{ id: string }>();
  const request = useAdminRequest(id);
  const { notify, refreshCounts } = useAdmin();
  const [choice, setChoice] = useState<RequestStatus | null>(null);
  const [replyChoice, setReplyChoice] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const back = (
    <Link href="/admin/requests" className="mb-5 inline-flex min-h-12 items-center gap-2 rounded-xl px-2 font-semibold text-primary underline underline-offset-4">
      <ArrowLeft aria-hidden className="size-5" />All requests
    </Link>
  );

  if (request.loading) return <>{back}<Loading label="Loading…" height="h-96" /></>;
  if (request.error || !request.data) {
    return <>{back}<Alert tone="error" title={request.error ? "Could not load this request." : "This request was not found."}
      action={request.error && <Button variant="secondary" onClick={request.reload}>Try again</Button>} /></>;
  }

  const item = request.data;
  const selected = choice ?? item.status;
  const savedReply = item.staff_reply ?? "";
  const replyValue = replyChoice ?? savedReply;
  const statusChanged = selected !== item.status;
  const replyChanged = replyValue.trim() !== savedReply.trim();
  const hasChanges = statusChanged || replyChanged;

  async function saveChanges(nextStatus: RequestStatus, previousStatus: RequestStatus, nextReply: string, includeReply: boolean, isUndo = false) {
    setSaving(true);
    setError("");
    const patch: Record<string, string | null> = {};
    if (nextStatus !== previousStatus || !includeReply) patch.status = nextStatus;
    if (includeReply) {
      const trimmed = nextReply.trim();
      patch.staff_reply = trimmed || null;
      patch.replied_at = trimmed ? new Date().toISOString() : null;
    }

    const { error: updateError } = await supabase.from("assistance_requests").update(patch).eq("id", item.id);
    setSaving(false);
    if (updateError) {
      const missingColumn = updateError.code === "42703" || updateError.code === "PGRST204" || updateError.message.includes("staff_reply");
      setError(
        missingColumn
          ? "Reply could not be saved because migration 202612100005_request_staff_reply.sql has not been run in Supabase yet."
          : `Changes were not saved: ${updateError.message}`,
      );
      return;
    }

    setChoice(null);
    if (includeReply) setReplyChoice(null);
    request.reload();
    refreshCounts();

    if (isUndo) {
      notify(`Status changed back to ${statusLabel[nextStatus]}.`);
    } else if (nextStatus !== previousStatus && includeReply) {
      notify(`Saved reply and changed status to ${statusLabel[nextStatus]}.`, {
        label: "Undo status",
        onAction: () => saveChanges(previousStatus, nextStatus, nextReply, false, true),
      });
    } else if (nextStatus !== previousStatus) {
      notify(`Status changed to ${statusLabel[nextStatus]}.`, {
        label: "Undo",
        onAction: () => saveChanges(previousStatus, nextStatus, nextReply, false, true),
      });
    } else {
      notify("Reply saved.");
    }
  }

  return (
    <>
      {back}
      <div className="mb-7 flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="text-ink-muted">Reference {shortReference(item.id)} · sent {formatLongDateTime(item.created_at)}</p>
          <h1 className="font-display text-3xl font-semibold">{item.service_type}</h1>
        </div>
        <StatusBadge status={item.status} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.3fr_1fr]">
        <div className="space-y-6">
          <Card>
            <h2 className="font-display text-xl font-semibold">From</h2>
            <dl className="mt-4 grid gap-4 sm:grid-cols-2">
              <div><dt className="text-sm font-bold text-ink-muted">Name</dt><dd className="text-lg">{item.full_name}</dd></div>
              <div>
                <dt className="text-sm font-bold text-ink-muted">Phone</dt>
                <dd className="text-lg">
                  {item.contact_number
                    ? <a href={`tel:${item.contact_number.replace(/[^\d+]/g, "")}`} className="inline-flex min-h-12 items-center gap-2 font-semibold text-primary underline underline-offset-4"><Phone aria-hidden className="size-4" />{item.contact_number}</a>
                    : <span className="text-ink-muted">Not given</span>}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-sm font-bold text-ink-muted">Account email</dt>
                <dd className="text-lg">
                  {item.requester_email
                    ? <a href={`mailto:${item.requester_email}`} className="inline-flex min-h-12 items-center gap-2 break-all font-semibold text-primary underline underline-offset-4"><Mail aria-hidden className="size-4 shrink-0" />{item.requester_email}</a>
                    : <span className="text-ink-muted">Not on file</span>}
                </dd>
              </div>
              <div className="sm:col-span-2">
                <dt className="text-sm font-bold text-ink-muted">Their message</dt>
                <dd className="mt-1 whitespace-pre-wrap break-words text-lg">{item.message || <span className="text-ink-muted">No message.</span>}</dd>
              </div>
            </dl>
          </Card>

          <Card>
            <form onSubmit={(event) => { event.preventDefault(); if (hasChanges) void saveChanges(selected, item.status, replyValue, replyChanged); }}>
              <fieldset>
                <legend className="font-display text-xl font-semibold">Change status</legend>
                <p className="mt-1 text-ink-muted">The senior sees the new status on their request page.</p>
                <div className="mt-4 grid gap-2 sm:grid-cols-2">
                  {requestStatuses.map((status) => (
                    <label key={status} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-2 ${selected === status ? "border-primary bg-primary-tint" : "border-line hover:bg-primary-tint/60"}`}>
                      <input type="radio" name="status" value={status} checked={selected === status} onChange={() => setChoice(status)} className="size-5 accent-primary" />
                      <span>
                        <span className="block font-bold">{statusLabel[status]}{status === item.status && <span className="font-normal text-ink-muted"> (now)</span>}</span>
                        <span className="block text-sm text-ink-muted">{statusHelp[status]}</span>
                      </span>
                    </label>
                  ))}
                </div>
              </fieldset>

              <div className="mt-6 border-t border-line pt-6">
                <TextAreaField
                  label="Reply to the senior"
                  optional
                  rows={4}
                  maxLength={1000}
                  hint="Write clear next steps, what documents to bring, office hours, or why it was declined. The senior sees this in My requests."
                  value={replyValue}
                  onChange={(event) => setReplyChoice(event.target.value)}
                />
              </div>

              {error && <Alert tone="error" className="mt-4">{error}</Alert>}
              <div className="mt-5 flex flex-wrap gap-3">
                <Button type="submit" disabled={saving || !hasChanges} icon={<Save aria-hidden className="size-5" />}>
                  {saving ? "Saving…" : !hasChanges ? "No changes" : statusChanged ? `Save: ${statusLabel[selected]}` : "Save reply"}
                </Button>
                {hasChanges && (
                  <Button variant="secondary" onClick={() => { setChoice(null); setReplyChoice(null); setError(""); }}>Cancel</Button>
                )}
              </div>
            </form>
          </Card>
        </div>

        <Card className="h-fit">
          <h2 className="font-display text-xl font-semibold">What the senior sees</h2>
          <div className="mt-5"><RequestTracker status={item.status} /></div>
          <p className="mt-5 rounded-xl bg-surface-tint p-4">{nextStepText[item.status]}</p>
          {item.staff_reply?.trim() && (
            <div className="mt-4 rounded-xl border-2 border-primary bg-primary-tint p-4">
              <p className="flex items-center gap-2 font-bold text-ink">
                <MessageSquareText aria-hidden className="size-5 text-primary" />Reply from the office
              </p>
              <p className="mt-2 whitespace-pre-wrap break-words text-base text-ink">{item.staff_reply}</p>
            </div>
          )}
        </Card>
      </div>
    </>
  );
}
