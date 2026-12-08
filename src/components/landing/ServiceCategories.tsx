"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { portalLinks } from "@/lib/site";
import { Alert, Button } from "@/components/ui";

type Category = { name: string; icon: string; examples: string[]; count: number };
type State = { status: "loading" } | { status: "error" } | { status: "ready"; categories: Category[] };

/** One large tile per service category, read from the services table. */
export function ServiceCategories() {
  const [state, setState] = useState<State>({ status: "loading" });

  async function load() {
    setState({ status: "loading" });
    const { data, error } = await supabase.from("services").select("icon,title,category").order("title");
    if (error) {
      setState({ status: "error" });
      return;
    }
    const byName = new Map<string, Category>();
    for (const row of data ?? []) {
      const existing = byName.get(row.category);
      if (existing) {
        existing.count += 1;
        existing.examples.push(row.title);
      } else {
        byName.set(row.category, { name: row.category, icon: row.icon, examples: [row.title], count: 1 });
      }
    }
    setState({ status: "ready", categories: [...byName.values()].sort((a, b) => a.name.localeCompare(b.name)) });
  }

  useEffect(() => {
    queueMicrotask(() => void load());
  }, []);

  if (state.status === "error") {
    return <Alert tone="error" title="We could not load the services right now."
      action={<Button variant="secondary" onClick={() => void load()}>Try again</Button>} />;
  }

  if (state.status === "loading") {
    return (
      <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-5" aria-busy="true" aria-label="Loading services">
        {[0, 1, 2].map((key) => <div key={key} className="h-48 animate-pulse rounded-3xl bg-surface-tint" />)}
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-5">
      {state.categories.map((category) => (
        <li key={category.name}>
          <Link href={portalLinks.category(category.name)}
            className="group flex h-full flex-col rounded-3xl bg-surface p-7 shadow-sm ring-1 ring-line transition-colors hover:bg-primary-tint hover:ring-primary">
            <span aria-hidden className="flex size-16 items-center justify-center rounded-2xl bg-primary-tint text-4xl transition-colors group-hover:bg-surface">{category.icon}</span>
            <span className="mt-5 font-display text-2xl font-semibold text-ink">{category.name}</span>
            <span className="mt-2 flex-1 text-lg text-ink-muted">{category.examples.slice(0, 2).join(", ")}</span>
            <span className="mt-5 inline-flex items-center gap-2 text-lg font-semibold text-primary">
              {category.count === 1 ? "See 1 service" : `See ${category.count} services`}
              <ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-1" />
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
