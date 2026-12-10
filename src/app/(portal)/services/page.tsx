"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Search, Star } from "lucide-react";
import type { Service } from "@/lib/models";
import { useSavedServices, useServices } from "@/lib/portalData";
import { portalLinks } from "@/lib/site";
import { Alert, Button, EmptyState, Loading, SelectField } from "@/components/ui";
import { ServiceCard, ServiceGrid } from "@/components/portal/ServiceCard";

/** Keeps the chosen topic in the address (?category=Health) so Back and bookmarks work. */
function readCategory() {
  return new URLSearchParams(window.location.search).get("category") || "All";
}

type Topic = { name: string; icon: string; count: number };

export default function ServicesPage() {
  const services = useServices();
  const { saved, isSaved, toggle } = useSavedServices();
  const [category, setCategory] = useState("All");
  const [search, setSearch] = useState("");

  useEffect(() => {
    queueMicrotask(() => setCategory(readCategory()));
    const onBack = () => setCategory(readCategory());
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, []);

  function chooseCategory(next: string) {
    setCategory(next);
    const url = next === "All" ? portalLinks.services : portalLinks.category(next);
    window.history.pushState(null, "", url);
  }

  const topics = useMemo(() => {
    const byName = new Map<string, Topic>();
    for (const item of services.data) {
      const topic = byName.get(item.category);
      if (topic) topic.count += 1;
      else byName.set(item.category, { name: item.category, icon: item.icon, count: 1 });
    }
    return [...byName.values()].sort((a, b) => a.name.localeCompare(b.name));
  }, [services.data]);

  const words = search.trim().toLowerCase();
  const visible = services.data.filter((item) =>
    (category === "All" || item.category === category) &&
    `${item.title} ${item.description} ${item.category}`.toLowerCase().includes(words)
  );

  // Showing everything: one section per topic, so people can scan by subject.
  const groups = useMemo(() => {
    const byName = new Map<string, Service[]>();
    for (const item of visible) byName.set(item.category, [...(byName.get(item.category) ?? []), item]);
    return [...byName.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [visible]);

  const showGroups = category === "All" && !words;

  function reset() {
    setSearch("");
    chooseCategory("All");
  }

  return (
    <>
      {/* The search desk: the first thing on the page, in the pine green of the site. */}
      <section aria-labelledby="services-title" className="bg-chrome relative overflow-hidden rounded-[2rem] px-5 py-7 text-white sm:px-8 sm:py-9 lg:px-12 lg:py-12">
        <div aria-hidden className="absolute -right-24 -top-28 size-80 rounded-full bg-chrome-strong" />
        <div aria-hidden className="absolute -bottom-16 right-16 hidden size-40 rounded-full border-[14px] border-chrome-strong md:block" />

        <div className="relative max-w-2xl">
          <h1 id="services-title" className="font-display text-3xl font-semibold lg:text-4xl">Services</h1>
          <p className="mt-2 hidden text-xl sm:block">Find help with pensions, health, IDs and more. Each service tells you what it offers and what to bring.</p>

          <form role="search" className="mt-5 sm:mt-7"
            onSubmit={(event) => { event.preventDefault(); document.getElementById("service-results")?.focus(); }}>
            <label htmlFor="service-search" className="text-lg font-semibold">Search for a service</label>
            <div className="mt-2 flex flex-col gap-2 sm:flex-row sm:gap-3">
              <input id="service-search" type="search" value={search} placeholder="Such as pension" autoComplete="off"
                onChange={(event) => setSearch(event.target.value)}
                className="min-h-14 min-w-0 flex-1 rounded-xl border-2 border-white bg-surface px-4 text-lg text-ink placeholder:text-ink-muted" />
              <button type="submit" className="inline-flex min-h-14 shrink-0 items-center justify-center gap-2 rounded-xl bg-accent px-4 text-lg font-bold text-ink transition-colors hover:bg-accent-tint sm:px-6">
                <Search aria-hidden className="size-6" />Search
              </button>
            </div>
          </form>

          <Link href={portalLinks.saved} className="mt-5 inline-flex min-h-12 items-center gap-2 rounded-xl text-lg font-semibold underline underline-offset-4 hover:bg-chrome-strong">
            <Star aria-hidden className={`size-5 ${saved.length > 0 ? "fill-white" : ""}`} />
            My saved services{saved.length > 0 && ` (${saved.length})`}
          </Link>
        </div>
      </section>

      {/* Topics: big buttons with how many services each has. Phones get one drop-down instead. */}
      {topics.length > 0 && (
        <>
          <div className="mt-6 sm:hidden">
            <SelectField label="Topic" value={category} onChange={(event) => chooseCategory(event.target.value)}>
              <option value="All">All services ({services.data.length})</option>
              {topics.map((topic) => <option key={topic.name} value={topic.name}>{topic.name} ({topic.count})</option>)}
            </SelectField>
          </div>
          <div className="mt-8 hidden sm:block">
            <h2 id="topic-label" className="font-display text-2xl font-semibold">Choose a topic</h2>
            <div role="group" aria-labelledby="topic-label" className="mt-4 flex flex-wrap gap-3">
              {[{ name: "All", icon: "", count: services.data.length }, ...topics].map((topic) => {
                const active = category === topic.name;
                return (
                  <button key={topic.name} type="button" onClick={() => chooseCategory(topic.name)} aria-pressed={active}
                    className={`inline-flex min-h-14 items-center gap-3 rounded-2xl border-2 py-2 pl-3 pr-3 text-lg transition-colors ${active ? "border-primary bg-primary font-bold text-white" : "border-line bg-surface font-semibold text-ink hover:border-primary hover:bg-primary-tint"}`}>
                    {topic.icon && <span aria-hidden className="text-2xl leading-none">{topic.icon}</span>}
                    <span className={topic.icon ? "" : "pl-2"}>{topic.name === "All" ? "All services" : topic.name}</span>
                    <span className={`rounded-full px-2.5 text-base font-bold tabular-nums ${active ? "bg-primary-strong text-white" : "bg-surface-tint text-ink"}`}>
                      {topic.count}<span className="sr-only">{topic.count === 1 ? " service" : " services"}</span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </>
      )}

      <div className="mt-8 sm:mt-10">
        {services.error ? (
          <Alert tone="error" title="We could not load the services right now."
            action={<Button variant="secondary" onClick={services.reload} icon={<RefreshCw aria-hidden className="size-5" />}>Try again</Button>} />
        ) : services.loading ? (
          <Loading label="Loading services…" count={4} height="h-56" layout="grid" />
        ) : visible.length === 0 ? (
          <EmptyState title="No services found"
            action={<Button variant="secondary" onClick={reset}>Show all services</Button>}>
            Try a different word, or show all services.
          </EmptyState>
        ) : (
          <>
            <p id="service-results" tabIndex={-1} role="status" className="mb-4 text-lg text-ink-muted">
              {words ? `${visible.length === 1 ? "1 service" : `${visible.length} services`} for “${search.trim()}”` : visible.length === 1 ? "1 service" : `${visible.length} services`}
            </p>
            {showGroups ? (
              // Laptops: an index, with each topic's name in a column beside its services.
              <div className="space-y-10 lg:space-y-0 lg:divide-y-2 lg:divide-line">
                {groups.map(([name, items]) => {
                  const headingId = `topic-${name.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
                  const icon = topics.find((topic) => topic.name === name)?.icon;
                  return (
                    <section key={name} aria-labelledby={headingId} className="lg:grid lg:grid-cols-[13rem_minmax(0,1fr)] lg:gap-10 lg:py-10 lg:first:pt-2">
                      <div className="mb-5 flex items-center gap-4 border-b-2 border-line pb-3 lg:sticky lg:top-28 lg:mb-0 lg:block lg:self-start lg:border-b-0 lg:pb-0">
                        {icon && <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-2xl bg-surface text-3xl ring-1 ring-line lg:size-16 lg:text-4xl">{icon}</span>}
                        <div>
                          <h2 id={headingId} className="font-display text-2xl font-semibold lg:mt-4 lg:text-3xl">{name}</h2>
                          <p className="text-lg text-ink-muted">{items.length === 1 ? "1 service" : `${items.length} services`}</p>
                        </div>
                      </div>
                      <ServiceGrid>
                        {items.map((item) => <ServiceCard key={item.id} item={item} showCategory={false} saved={isSaved(item.id)} onToggleSave={() => toggle(item.id)} />)}
                      </ServiceGrid>
                    </section>
                  );
                })}
              </div>
            ) : (
              <ServiceGrid>
                {visible.map((item) => <ServiceCard key={item.id} headingLevel="h2" item={item} showCategory={category === "All"} saved={isSaved(item.id)} onToggleSave={() => toggle(item.id)} />)}
              </ServiceGrid>
            )}
          </>
        )}
      </div>
    </>
  );
}
