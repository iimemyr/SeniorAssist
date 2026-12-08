"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { homeFor, useSession } from "@/lib/useSession";

/** On login and signup: someone already signed in is taken to their own start page instead. */
export function useRedirectIfSignedIn() {
  const router = useRouter();
  const { user, role, loading } = useSession();

  useEffect(() => {
    if (!loading && user && role) router.replace(homeFor(role));
  }, [loading, user, role, router]);

  return { checking: loading || Boolean(user) };
}
