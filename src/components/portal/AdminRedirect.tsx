"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/useSession";

/**
 * Administrators work only in the admin area. If an admin opens a senior portal page,
 * send them to /admin instead of showing the senior's screens.
 * (This only decides what the screen shows; Supabase row-level security still protects the data.)
 */
export function AdminRedirect({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { role } = useSession();

  useEffect(() => {
    if (role === "admin") router.replace("/admin");
  }, [role, router]);

  if (role === "admin") {
    return <p role="status" className="p-10 text-center text-xl text-ink-muted">Opening the admin area…</p>;
  }
  return <>{children}</>;
}
