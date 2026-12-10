"use client";

import { useEffect, useState } from "react";
import { Megaphone } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { formatLongDate } from "@/lib/format";
import type { Announcement } from "@/lib/models";
import { Loading } from "@/components/ui";
import { NoticeText } from "@/components/portal/NoticeText";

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
    return <Loading label="Loading the news…" count={3} layout="row" />;
  }

  if (state.status === "error" || state.items.length === 0) {
    return (
      <p className="rounded-3xl bg-surface p-7 text-lg text-ink-muted ring-1 ring-line">
        {state.status === "error" ? "We could not load the news right now. Please try again later." : "There is no news right now. New announcements from the office will appear here."}
      </p>
    );
  }

  return (
    <ul className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
      {state.items.map((item) => (
        <li key={item.id} className="flex flex-col rounded-3xl bg-surface p-7 shadow-sm ring-1 ring-line">
          <span aria-hidden className="flex size-12 items-center justify-center rounded-full bg-accent-tint text-accent-strong">
            <Megaphone className="size-6" />
          </span>
          <time dateTime={item.created_at} className="mt-4 text-base text-ink-muted">{formatLongDate(item.created_at)}</time>
          <h3 className="mt-1 break-words font-display text-2xl font-semibold text-ink">{item.title}</h3>
          <NoticeText text={item.body} className="mt-2 line-clamp-4 text-lg text-ink" />
        </li>
      ))}
    </ul>
  );
}
