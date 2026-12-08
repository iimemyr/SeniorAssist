"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useAdminAnnouncements } from "@/lib/adminData";
import type { Announcement } from "@/lib/models";
import { formatShortDateTime } from "@/lib/format";
import { Alert, Button, LinkButton } from "@/components/ui";
import { AdminPageHeader, TableFrame, td, th } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useAdmin } from "@/components/admin/AdminProvider";
import { PublishedBadge } from "@/components/admin/PublishedBadge";

export default function AdminAnnouncementsPage() {
  const news = useAdminAnnouncements();
  const { notify } = useAdmin();
  const [toDelete, setToDelete] = useState<Announcement | null>(null);
  const [error, setError] = useState("");

  async function confirmDelete() {
    if (!toDelete) return;
    const { error: deleteError } = await supabase.from("announcements").delete().eq("id", toDelete.id);
    if (deleteError) setError(`Could not delete “${toDelete.title}”: ${deleteError.message}`);
    else {
      notify(`“${toDelete.title}” was deleted.`);
      news.reload();
    }
    setToDelete(null);
  }

  async function togglePublished(item: Announcement) {
    const next = !item.published;
    const { error: updateError } = await supabase.from("announcements").update({ published: next }).eq("id", item.id);
    if (updateError) {
      setError(`Could not change “${item.title}”: ${updateError.message}`);
      return;
    }
    news.reload();
    notify(next ? `“${item.title}” is now published.` : `“${item.title}” is now a draft.`, {
      label: "Undo",
      onAction: async () => {
        await supabase.from("announcements").update({ published: item.published }).eq("id", item.id);
        news.reload();
      },
    });
  }

  return (
    <>
      <AdminPageHeader title="News" description="Announcements shown to seniors. Drafts are only visible here."
        action={<LinkButton href="/admin/announcements/new" icon={<Plus aria-hidden className="size-5" />}>Write news</LinkButton>} />

      {error && <Alert tone="error" className="mb-5">{error}</Alert>}
      {news.error ? (
        <Alert tone="error" title="Could not load news." action={<Button variant="secondary" onClick={news.reload}>Try again</Button>} />
      ) : (
        <TableFrame>
          <table className="w-full min-w-[44rem] border-collapse">
            <thead>
              <tr>
                <th scope="col" className={th}>Title</th>
                <th scope="col" className={th}>Created</th>
                <th scope="col" className={th}>Shown to seniors</th>
                <th scope="col" className={th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {news.data.map((item) => (
                <tr key={item.id} className="hover:bg-primary-tint/60">
                  <td className={td}>
                    <Link href={`/admin/announcements/${item.id}`} className="inline-flex min-h-12 items-center font-bold text-primary underline underline-offset-4">{item.title}</Link>
                    <span className="mt-0.5 line-clamp-1 block text-sm text-ink-muted">{item.body}</span>
                  </td>
                  <td className={`${td} whitespace-nowrap`}>{formatShortDateTime(item.created_at)}</td>
                  <td className={td}><PublishedBadge published={item.published} /></td>
                  <td className={`${td} whitespace-nowrap`}>
                    <div className="flex justify-end gap-2">
                      <Button variant="secondary" onClick={() => void togglePublished(item)}>{item.published ? "Unpublish" : "Publish"}</Button>
                      <LinkButton href={`/admin/announcements/${item.id}`} variant="secondary" aria-label={`Edit ${item.title}`}>Edit</LinkButton>
                      <Button variant="danger" onClick={() => setToDelete(item)} aria-label={`Delete ${item.title}`}>Delete</Button>
                    </div>
                  </td>
                </tr>
              ))}
              {news.loading && <tr><td colSpan={4} className={`${td} py-8 text-center text-ink-muted`}>Loading…</td></tr>}
              {!news.loading && news.data.length === 0 && <tr><td colSpan={4} className={`${td} py-8 text-center text-lg text-ink-muted`}>No news yet. Press “Write news”.</td></tr>}
            </tbody>
          </table>
        </TableFrame>
      )}

      <ConfirmDialog open={toDelete !== null} danger title={`Delete “${toDelete?.title ?? ""}”?`} confirmLabel="Delete news"
        onConfirm={() => void confirmDelete()} onCancel={() => setToDelete(null)}>
        Seniors will no longer see this announcement. This cannot be undone.
      </ConfirmDialog>
    </>
  );
}
