"use client";

import { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { formatLongDate } from "@/lib/format";
import type { Announcement } from "@/lib/models";

type State = { status: "loading" } | { status: "error" } | { status: "ready"; items: Announcement[] };

/** Up to three of the newest published announcements, with dates written in full. */
export function LatestAnnouncements() {
  const [state, setState] = useState<State>({ status: "loading" });

  useEffect(() => {
    queueMicrotask(async () => {
      const { data, error } = await supabase.from("announcements")
        .select("id,title,body,published,created_at")
        .eq("published", true)
        .order("created_at", { ascending: false })
        .limit(3);
      setState(error ? { status: "error" } : { status: "ready", items: (data ?? []) as Announcement[] });
    });
  }, []);

  if (state.status === "loading") {
    return (
      <div className="grid gap-5 md:grid-cols-3" aria-busy="true" aria-label="Loading announcements">
        {[0, 1, 2].map((key) => <div key={key} className="h-44 animate-pulse rounded-3xl bg-surface-tint" />)}
      </div>
    );
  }

  if (state.status === "error" || state.items.length === 0) {
    return (
      <p className="rounded-3xl bg-surface p-7 text-lg text-ink-muted ring-1 ring-line">
        {state.status === "error" ? "We could not load the news right now. Please try again later." : "There is no news right now. New announcements from the office will appear here."}
      </p>
    );
  }

  return (
    <ul className="grid gap-5 md:grid-cols-3">
      {state.items.map((item) => (
        <li key={item.id} className="flex flex-col rounded-3xl bg-surface p-7 shadow-sm ring-1 ring-line">
          <span aria-hidden className="flex size-12 items-center justify-center rounded-full bg-accent-tint text-accent-strong">
            <Megaphone className="size-6" />
          </span>
          <time dateTime={item.created_at} className="mt-4 text-base text-ink-muted">{formatLongDate(item.created_at)}</time>
          <h3 className="mt-1 font-display text-2xl font-semibold text-ink">{item.title}</h3>
          <p className="mt-2 line-clamp-4 whitespace-pre-wrap text-lg text-ink">{item.body}</p>
        </li>
      ))}
    </ul>
  );
}
