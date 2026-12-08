"use client";

import Link from "next/link";
import { useEffect } from "react";
import { useSession } from "@/lib/useSession";
import { buttonClass, Card } from "@/components/ui";
import { AdminProvider } from "@/components/admin/AdminProvider";
import { AdminShell } from "@/components/admin/AdminShell";

/**
 * Admin area frame: navy skin (data-area="admin"), denser 16px text, and an administrator check.
 * The check only decides what is shown; Supabase row-level security protects the data itself.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, role, loading } = useSession();

  // Admin pages use the denser 16px base, whatever text size the senior site is set to.
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-area-root", "admin");
    return () => root.removeAttribute("data-area-root");
  }, []);

  if (loading) {
    return <div data-area="admin" className="min-h-screen bg-bg p-8 text-lg text-ink">Checking administrator access…</div>;
  }
  if (role !== "admin") {
    return (
      <div data-area="admin" className="min-h-screen bg-bg p-8 text-ink">
        <Card className="mx-auto max-w-xl p-8">
          <h1 className="font-display text-3xl font-semibold">Administrator access required</h1>
          <p className="mt-3 text-lg">{user ? "Your account does not have the administrator role." : "Please log in with an administrator account."}</p>
          <Link href={user ? "/dashboard" : "/login"} className={buttonClass("primary", "md", "mt-6")}>{user ? "Go to my dashboard" : "Go to login"}</Link>
        </Card>
      </div>
    );
  }

  return (
    <div data-area="admin">
      <AdminProvider>
        <AdminShell>{children}</AdminShell>
      </AdminProvider>
    </div>
  );
}
