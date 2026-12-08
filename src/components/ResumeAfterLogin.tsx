"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { clearReturnPath, peekReturnPath } from "@/lib/returnPath";
import { useSession } from "@/lib/useSession";

/**
 * Finishes the "come back after login" trip (see lib/returnPath):
 * - once they arrive, the remembered address is forgotten;
 * - the email confirmation link opens the home page, so a signed-in person is sent on from there;
 * - a visitor who goes to the home page without logging in has left the task, so it is forgotten.
 */
export function ResumeAfterLogin() {
  const router = useRouter();
  const pathname = usePathname();
  const { user, role, loading } = useSession();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      if (pathname === "/") clearReturnPath();
      return;
    }
    const target = peekReturnPath();
    if (!target || !role) return;
    if (role === "admin" || pathname === target.split("?")[0]) clearReturnPath();
    else if (pathname === "/") router.replace(target);
  }, [loading, user, role, pathname, router]);

  return null;
}
