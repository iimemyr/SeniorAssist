"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/useSession";
import { destinationFor } from "@/lib/returnPath";

/** On login and signup: someone already signed in is taken to where they were going, or their start page. */
export function useRedirectIfSignedIn() {
  const router = useRouter();
  const { user, role, loading } = useSession();

  useEffect(() => {
    if (!loading && user && role) router.replace(destinationFor(role));
  }, [loading, user, role, router]);

  return { checking: loading || Boolean(user) };
}
