"use client";

import { LogOut } from "lucide-react";
import { useSession } from "@/lib/useSession";
import { Button, ContrastToggle } from "@/components/ui";
import { AdminPageHeader } from "@/components/admin/AdminPageHeader";

export default function AdminSettingsPage() {
  const { user, signOut } = useSession();
  const name = (user?.user_metadata?.full_name as string | undefined) || user?.email;

  async function logOut() {
    await signOut();
  }

  return (
    <>
      <AdminPageHeader title="Settings" description="Saved on this device. The admin area keeps one text size so tables stay readable." />
      <div className="max-w-2xl divide-y divide-line rounded-2xl bg-surface shadow-sm ring-1 ring-line">
        <section aria-labelledby="contrast-heading" className="p-6">
          <h2 id="contrast-heading" className="text-xl font-bold">Colors</h2>
          <p className="mt-1 text-ink-muted">High contrast uses black text on pure white, with stronger borders.</p>
          <div className="mt-4 max-w-sm"><ContrastToggle /></div>
        </section>
        <section aria-labelledby="account-heading" className="p-6">
          <h2 id="account-heading" className="text-xl font-bold">Account</h2>
          <p className="mt-1">Signed in as <strong>{name}</strong></p>
          <Button variant="secondary" className="mt-4" onClick={() => void logOut()} icon={<LogOut aria-hidden className="size-5" />}>Log out</Button>
        </section>
      </div>
    </>
  );
}
