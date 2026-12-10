"use client";

import { useEffect } from "react";
import { RefreshCw } from "lucide-react";
import type { Loadable } from "@/lib/portalData";
import { Button } from "@/components/ui";

/**
 * "Check for updates" with "Last checked 2:14 PM" beside it, read aloud after each check.
 * Also checks again by itself when the person comes back to the page (another tab, the phone unlocked).
 */
export function CheckForUpdates({ data }: { data: Pick<Loadable<unknown>, "reload" | "refreshing" | "checkedAt"> }) {
  const { reload, refreshing, checkedAt } = data;

  useEffect(() => {
    const onReturn = () => {
      if (document.visibilityState === "visible") reload();
    };
    document.addEventListener("visibilitychange", onReturn);
    return () => document.removeEventListener("visibilitychange", onReturn);
    // reload is a new function each render; listening once per page is enough.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const time = checkedAt ? new Date(checkedAt).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" }) : "";

  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
      <Button variant="secondary" onClick={reload} disabled={refreshing}
        icon={<RefreshCw aria-hidden className={`size-5 ${refreshing ? "motion-safe:animate-spin" : ""}`} />}>
        {refreshing ? "Checking…" : "Check for updates"}
      </Button>
      <p role="status" className="text-base text-ink-muted">{refreshing ? "Checking for updates…" : time ? `Last checked ${time}` : ""}</p>
    </div>
  );
}
