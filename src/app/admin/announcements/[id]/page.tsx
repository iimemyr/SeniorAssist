"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Megaphone, Save, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAdminAnnouncement } from "@/lib/adminData";
import { formatLongDate } from "@/lib/format";
import { Alert, Button, TextAreaField, TextField } from "@/components/ui";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { PublishedBadge } from "@/components/admin/PublishedBadge";
import { useAdmin } from "@/components/admin/AdminProvider";

export default function AdminAnnouncementEditorPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();
  const { notify } = useAdmin();
  const announcement = useAdminAnnouncement(id);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [published, setPublished] = useState(false);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [errors, setErrors] = useState<{ title?: string; body?: string }>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const item = announcement.data;
    if (isNew || !item || loadedFor === item.id) return;
    queueMicrotask(() => {
      setTitle(item.title);
      setBody(item.body);
      setPublished(item.published);
      setLoadedFor(item.id);
    });
  }, [isNew, announcement.data, loadedFor]);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const found: { title?: string; body?: string } = {};
    if (!title.trim()) found.title = "Enter a title.";
    if (!body.trim()) found.body = "Enter the message.";
    setErrors(found);
    if (found.title || found.body) return;
    setSaving(true);
    const payload = { title: title.trim(), body: body.trim(), published };
    const result = isNew
      ? await supabase.from("announcements").insert(payload)
      : await supabase.from("announcements").update(payload).eq("id", id);
    setSaving(false);
    if (result.error) {
      setMessage(`Not saved: ${result.error.message}`);
      return;
    }
    notify(published ? `“${payload.title}” is published.` : `“${payload.title}” is saved as a draft.`);
    router.push("/admin/announcements");
  }

  async function remove() {
    const { error } = await supabase.from("announcements").delete().eq("id", id);
    setConfirmDelete(false);
    if (error) {
      setMessage(`Could not delete: ${error.message}`);
      return;
    }
    notify(`“${title}” was deleted.`);
    router.push("/admin/announcements");
  }

  const back = (
    <Link href="/admin/announcements" className="mb-5 inline-flex min-h-12 items-center gap-2 rounded-xl px-2 font-semibold text-primary underline underline-offset-4">
      <ArrowLeft aria-hidden className="size-5" />All news
    </Link>
  );

  if (!isNew && announcement.loading) return <>{back}<div className="h-96 animate-pulse rounded-2xl bg-surface-tint" /></>;
  if (!isNew && (announcement.error || !announcement.data)) {
    return <>{back}<Alert tone="error" title={announcement.error ? "Could not load this announcement." : "This announcement was not found."} /></>;
  }

  return (
    <>
      {back}
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h1 className="font-display text-3xl font-semibold">{isNew ? "Write news" : "Edit news"}</h1>
        {!isNew && <PublishedBadge published={announcement.data?.published ?? false} />}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <form onSubmit={save} noValidate className="space-y-5 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line">
          {message && <Alert tone="error">{message}</Alert>}
          <TextField label="Title" required maxLength={200} value={title} error={errors.title}
            hint="Short and plain, for example “Pension payout this Friday”." onChange={(event) => { setTitle(event.target.value); setErrors({}); }} />
          <TextAreaField label="Message" required rows={8} maxLength={5000} value={body} error={errors.body}
            hint="Say what, when and where. Short sentences are easiest to read." onChange={(event) => { setBody(event.target.value); setErrors({}); }} />
          <fieldset>
            <legend className="font-semibold">Who can see it</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {[{ value: false, label: "Draft", help: "Only admins can see it." }, { value: true, label: "Published", help: "Seniors see it now." }].map((option) => (
                <label key={option.label} className={`flex min-h-14 cursor-pointer items-center gap-3 rounded-xl border-2 px-4 py-2 ${published === option.value ? "border-primary bg-primary-tint" : "border-line hover:bg-primary-tint/60"}`}>
                  <input type="radio" name="published" checked={published === option.value} onChange={() => setPublished(option.value)} className="size-5 accent-primary" />
                  <span><span className="block font-bold">{option.label}</span><span className="block text-sm text-ink-muted">{option.help}</span></span>
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={saving} icon={<Save aria-hidden className="size-5" />}>
                {saving ? "Saving…" : published ? "Save and publish" : "Save draft"}
              </Button>
              <Link href="/admin/announcements" className="inline-flex min-h-12 items-center rounded-xl px-4 font-semibold text-primary underline underline-offset-4">Cancel</Link>
            </div>
            {!isNew && <Button variant="danger" onClick={() => setConfirmDelete(true)} icon={<Trash2 aria-hidden className="size-5" />}>Delete</Button>}
          </div>
        </form>

        <section aria-labelledby="preview-heading" className="h-fit xl:sticky xl:top-6">
          <h2 id="preview-heading" className="mb-3 font-display text-xl font-semibold">How seniors will see it</h2>
          <div data-area="senior" className="rounded-2xl bg-bg p-5 text-lg ring-1 ring-line">
            <article className="rounded-3xl bg-surface p-6 shadow-sm ring-1 ring-line">
              <p className="flex items-center gap-2 text-ink-muted">
                <Megaphone aria-hidden className="size-5 text-accent-strong" />
                {isNew || !announcement.data ? "Today" : formatLongDate(announcement.data.created_at)}
              </p>
              <p className="mt-2 font-display text-3xl font-semibold">{title || "Title"}</p>
              <p className="mt-3 whitespace-pre-wrap break-words">{body || "Your message will appear here."}</p>
            </article>
            {!published && <p className="mt-3 text-base text-ink-muted">This is a draft. Seniors will not see it until you publish it.</p>}
          </div>
        </section>
      </div>

      <ConfirmDialog open={confirmDelete} danger title={`Delete “${title}”?`} confirmLabel="Delete news"
        onConfirm={() => void remove()} onCancel={() => setConfirmDelete(false)}>
        Seniors will no longer see this announcement. This cannot be undone.
      </ConfirmDialog>
    </>
  );
}
