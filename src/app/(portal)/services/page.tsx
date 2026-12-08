"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Search, Star } from "lucide-react";
import { useSavedServices, useServices } from "@/lib/portalData";
import { portalLinks } from "@/lib/site";
import { Alert, Button, EmptyState, LinkButton, PageHeader, SelectField, TextField, Loading } from "@/components/ui";
import { ServiceCard, ServiceGrid } from "@/components/portal/ServiceCard";

/** Keeps the chosen category in the address (?category=Health) so Back and bookmarks work. */
function readCategory() {
  return new URLSearchParams(window.location.search).get("category") || "All";
}

export default function ServicesPage() {
  const services = useServices();
  const { isSaved, toggle } = useSavedServices();
  const [category, setCategory] = useState("All");
  const [draft, setDraft] = useState("");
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

  const categories = useMemo(() => ["All", ...new Set(services.data.map((item) => item.category))], [services.data]);
  const visible = services.data.filter((item) =>
    (category === "All" || item.category === category) &&
    `${item.title} ${item.description} ${item.category}`.toLowerCase().includes(search.trim().toLowerCase())
  );

  return (
    <>
      <PageHeader title="Services" descriptionFromTablet description="Read what each service offers and what to bring. Press a service to see more."
        action={<div className="hidden sm:block"><LinkButton href={portalLinks.saved} variant="secondary" icon={<Star aria-hidden className="size-5" />}>My saved services</LinkButton></div>} />

      {/* Results filter as you type; the button takes you down to them. */}
      <form role="search" onSubmit={(event) => { event.preventDefault(); setSearch(draft); document.getElementById("service-results")?.focus(); }}
        className="mb-4 flex flex-wrap items-end gap-3 sm:mb-6 sm:rounded-2xl sm:bg-surface sm:p-5 sm:shadow-sm sm:ring-1 sm:ring-line">
        <div className="min-w-0 flex-1 basis-40 sm:basis-64">
          <TextField label="Search for a service" type="search" value={draft} placeholder="Such as pension"
            onChange={(event) => { setDraft(event.target.value); setSearch(event.target.value); }} />
        </div>
        <Button type="submit" size="field" icon={<Search aria-hidden className="hidden size-6 sm:block" />}>Search</Button>
      </form>

      {/* Phones: one drop-down instead of three rows of buttons. */}
      <div className="mb-4 sm:hidden">
        <SelectField label="Show" value={category} onChange={(event) => chooseCategory(event.target.value)}>
          {categories.map((item) => <option key={item} value={item}>{item === "All" ? "All services" : item}</option>)}
        </SelectField>
      </div>

      <div className="mb-8 hidden sm:block">
        <p id="category-label" className="mb-3 text-lg font-semibold">Show</p>
        <div role="group" aria-labelledby="category-label" className="flex flex-wrap gap-2">
          {categories.map((item) => (
            <button key={item} type="button" onClick={() => chooseCategory(item)} aria-pressed={category === item}
              className={`min-h-12 rounded-full border-2 px-5 text-lg transition-colors ${category === item ? "border-primary bg-primary font-bold text-white" : "border-line-strong bg-surface font-medium text-ink hover:bg-primary-tint"}`}>
              {item === "All" ? "All services" : item}
            </button>
          ))}
        </div>
      </div>

      {services.error ? (
        <Alert tone="error" title="We could not load the services right now."
          action={<Button variant="secondary" onClick={services.reload} icon={<RefreshCw aria-hidden className="size-5" />}>Try again</Button>} />
      ) : services.loading ? (
        <Loading label="Loading services…" count={3} height="h-72" layout="grid" />
      ) : visible.length === 0 ? (
        <EmptyState title="No services found"
          action={<Button variant="secondary" onClick={() => { setDraft(""); setSearch(""); chooseCategory("All"); }}>Show all services</Button>}>
          Try a different word, or show all services.
        </EmptyState>
      ) : (
        <>
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 sm:mb-4">
            <p id="service-results" tabIndex={-1} role="status" className="text-lg text-ink-muted">{visible.length === 1 ? "1 service" : `${visible.length} services`}</p>
            <Link href={portalLinks.saved} className="inline-flex min-h-12 items-center gap-2 rounded-xl px-2 text-lg font-semibold text-primary underline underline-offset-4 sm:hidden">
              <Star aria-hidden className="size-5" />My saved services
            </Link>
          </div>
          <ServiceGrid>
            {visible.map((item) => <ServiceCard key={item.id} headingLevel="h2" item={item} saved={isSaved(item.id)} onToggleSave={() => toggle(item.id)} />)}
          </ServiceGrid>
        </>
      )}
    </>
  );
}
