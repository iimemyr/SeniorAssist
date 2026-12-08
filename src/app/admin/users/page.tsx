"use client";

import { useState } from "react";
import { ShieldCheck, User } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useProfiles, type Profile } from "@/lib/adminData";
import type { Role } from "@/lib/models";
import { useSession } from "@/lib/useSession";
import { Alert, Button, TextField } from "@/components/ui";
import { AdminPageHeader, TableFrame, td, th } from "@/components/admin/AdminPageHeader";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useAdmin } from "@/components/admin/AdminProvider";

function RoleBadge({ role }: { role: Role }) {
  return role === "admin"
    ? <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-tint px-3 py-1 text-sm font-semibold text-accent-strong"><ShieldCheck aria-hidden className="size-4" />Administrator</span>
    : <span className="inline-flex items-center gap-1.5 rounded-full bg-surface-tint px-3 py-1 text-sm font-semibold text-ink-muted ring-1 ring-line"><User aria-hidden className="size-4" />Senior / user</span>;
}

export default function AdminUsersPage() {
  const profiles = useProfiles();
  const { user } = useSession();
  const { notify } = useAdmin();
  const [search, setSearch] = useState("");
  const [pending, setPending] = useState<{ profile: Profile; role: Role } | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function applyRole() {
    if (!pending) return;
    setBusy(true);
    const { error: roleError } = await supabase.rpc("set_user_role", { target_user_id: pending.profile.id, new_role: pending.role });
    setBusy(false);
    const who = pending.profile.full_name || pending.profile.email || "This account";
    if (roleError) setError(`Could not change ${who}: ${roleError.message}`);
    else {
      notify(pending.role === "admin" ? `${who} is now an administrator.` : `${who} is now a normal user.`);
      profiles.reload();
    }
    setPending(null);
  }

  const query = search.trim().toLowerCase();
  const visible = profiles.data.filter((profile) => !query || `${profile.full_name ?? ""} ${profile.email ?? ""}`.toLowerCase().includes(query));
  const adminCount = profiles.data.filter((profile) => profile.role === "admin").length;
  const pendingName = pending ? pending.profile.full_name || pending.profile.email || "this account" : "";

  return (
    <>
      <AdminPageHeader title="Users" description={`${profiles.data.length} accounts · ${adminCount} ${adminCount === 1 ? "administrator" : "administrators"}. New accounts start as normal users.`} />

      {error && <Alert tone="error" className="mb-5">{error}</Alert>}
      <div className="mb-5 max-w-md">
        <TextField label="Search" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Name or email" />
      </div>

      {profiles.error ? (
        <Alert tone="error" title="Could not load accounts." action={<Button variant="secondary" onClick={profiles.reload}>Try again</Button>} />
      ) : (
        <TableFrame>
          <table className="w-full min-w-[40rem] border-collapse">
            <thead>
              <tr>
                <th scope="col" className={th}>Name</th>
                <th scope="col" className={th}>Email</th>
                <th scope="col" className={th}>Role</th>
                <th scope="col" className={th}><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((profile) => {
                const isMe = profile.id === user?.id;
                const name = profile.full_name || profile.email || profile.id;
                return (
                  <tr key={profile.id} className="hover:bg-primary-tint/60">
                    <td className={`${td} font-bold`}>{name}{isMe && <span className="font-normal text-ink-muted"> (you)</span>}</td>
                    <td className={td}>{profile.email}</td>
                    <td className={td}><RoleBadge role={profile.role} /></td>
                    <td className={`${td} text-right`}>
                      {isMe ? (
                        <span className="text-sm text-ink-muted">You cannot change your own role</span>
                      ) : profile.role === "admin" ? (
                        <Button variant="secondary" onClick={() => setPending({ profile, role: "user" })}>Make normal user</Button>
                      ) : (
                        <Button variant="secondary" onClick={() => setPending({ profile, role: "admin" })}>Make administrator</Button>
                      )}
                    </td>
                  </tr>
                );
              })}
              {profiles.loading && <tr><td colSpan={4} className={`${td} py-8 text-center text-ink-muted`}>Loading…</td></tr>}
              {!profiles.loading && visible.length === 0 && <tr><td colSpan={4} className={`${td} py-8 text-center text-lg text-ink-muted`}>No accounts match.</td></tr>}
            </tbody>
          </table>
        </TableFrame>
      )}

      <ConfirmDialog open={pending !== null} danger={pending?.role === "admin"} busy={busy}
        title={pending?.role === "admin" ? `Make ${pendingName} an administrator?` : `Remove administrator access from ${pendingName}?`}
        confirmLabel={pending?.role === "admin" ? "Make administrator" : "Make normal user"}
        onConfirm={() => void applyRole()} onCancel={() => setPending(null)}>
        {pending?.role === "admin"
          ? "They will see every request, including names and phone numbers, and can change services, news and other accounts. They will no longer see the senior pages."
          : "They will go back to the senior pages and will no longer see other people's requests or the admin area."}
      </ConfirmDialog>
    </>
  );
}
