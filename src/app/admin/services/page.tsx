"use client";

import Link from "next/link";
import { useState } from "react";
import { Plus, TriangleAlert } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useServices } from "@/lib/portalData";
import type { Service } from "@/lib/models";
import { Alert, Button, LinkButton } from "@/components/ui";
import { AdminPageHeader, TableFrame, td, th } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useAdmin } from "@/components/admin/AdminProvider";

function missingParts(item: Service) {
  const missing: string[] = [];
  if (item.details.length === 0) missing.push("what it offers");
  if (item.requirements.length === 0) missing.push("what to bring");
  return missing;
}

export default function AdminServicesPage() {
  const services = useServices();
  const { notify } = useAdmin();
  const [toDelete, setToDelete] = useState<Service | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  async function confirmDelete() {
    if (!toDelete) return;
    setDeleting(true);
    const { error: deleteError } = await supabase.from("services").delete().eq("id", toDelete.id);
    setDeleting(false);
    if (deleteError) {
      setError(`Could not delete “${toDelete.title}”: ${deleteError.message}`);
    } else {
      notify(`“${toDelete.title}” was deleted.`);
      services.reload();
    }
    setToDelete(null);
  }

  return (
    <>
      <AdminPageHeader title="Services" description="What seniors can read about and ask for help with."
        action={<LinkButton href="/admin/services/new" icon={<Plus aria-hidden className="size-5" />}>Add service</LinkButton>} />

      {error && <Alert tone="error" className="mb-5">{error}</Alert>}
      {services.error ? (
        <Alert tone="error" title="Could not load services." action={<Button variant="secondary" onClick={services.reload}>Try again</Button>} />
      ) : (
        <TableFrame>
          <table className="w-full min-w-[44rem] border-collapse">
            <thead>
              <tr>
                <th scope="col" className={th}>Service</th>
                <th scope="col" className={th}>Category</th>
                <th scope="col" className={th}>Information for seniors</th>
                <th scope="col" className={th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {services.data.map((item) => {
                const missing = missingParts(item);
                return (
                  <tr key={item.id} className="hover:bg-primary-tint/60">
                    <td className={td}>
                      <Link href={`/admin/services/${item.id}`} className="flex min-h-12 items-center gap-3 font-bold text-primary underline underline-offset-4">
                        <span aria-hidden className="text-2xl no-underline">{item.icon}</span>{item.title}
                      </Link>
                      <span className="mt-0.5 block text-sm text-ink-muted">{item.office}</span>
                    </td>
                    <td className={td}>{item.category}</td>
                    <td className={td}>
                      {missing.length === 0
                        ? <span className="rounded-full bg-status-approved-bg px-3 py-1 text-sm font-semibold text-status-approved">Complete</span>
                        : <span className="inline-flex items-center gap-1.5 rounded-full bg-status-pending-bg px-3 py-1 text-sm font-semibold text-status-pending">
                            <TriangleAlert aria-hidden className="size-4" />Missing {missing.join(" and ")}
                          </span>}
                    </td>
                    <td className={`${td} whitespace-nowrap text-right`}>
                      <div className="flex justify-end gap-2">
                        <LinkButton href={`/admin/services/${item.id}`} variant="secondary" aria-label={`Edit ${item.title}`}>Edit</LinkButton>
                        <Button variant="danger" onClick={() => setToDelete(item)} aria-label={`Delete ${item.title}`}>Delete</Button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {services.loading && <tr><td colSpan={4} className={`${td} py-8 text-center text-ink-muted`}>Loading…</td></tr>}
              {!services.loading && services.data.length === 0 && <tr><td colSpan={4} className={`${td} py-8 text-center text-lg text-ink-muted`}>No services yet. Press “Add service”.</td></tr>}
            </tbody>
          </table>
        </TableFrame>
      )}

      <ConfirmDialog open={toDelete !== null} danger title={`Delete “${toDelete?.title ?? ""}”?`} confirmLabel="Delete service"
        busy={deleting} onConfirm={() => void confirmDelete()} onCancel={() => setToDelete(null)}>
        Seniors will no longer see this service. Requests already sent keep the service name. This cannot be undone.
      </ConfirmDialog>
    </>
  );
}
