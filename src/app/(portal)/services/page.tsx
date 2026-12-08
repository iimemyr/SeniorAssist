"use client";

import { useEffect, useMemo, useState } from "react";
import { RefreshCw, Search, Star } from "lucide-react";
import { useSavedServices, useServices } from "@/lib/portalData";
import { portalLinks } from "@/lib/site";
import { Alert, Button, EmptyState, LinkButton, PageHeader, TextField } from "@/components/ui";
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
      <PageHeader title="Services" description="Read what each service offers and what to bring. Press a service to see more."
        action={<LinkButton href={portalLinks.saved} variant="secondary" icon={<Star aria-hidden className="size-5" />}>My saved services</LinkButton>} />

      <form role="search" onSubmit={(event) => { event.preventDefault(); setSearch(draft); }}
        className="mb-6 flex flex-wrap items-end gap-3 rounded-2xl bg-surface p-5 shadow-sm ring-1 ring-line">
        <div className="min-w-0 flex-1 basis-64">
          <TextField label="Search for a service" type="search" value={draft} placeholder="For example: pension, medicine, ID"
            onChange={(event) => { setDraft(event.target.value); setSearch(event.target.value); }} />
        </div>
        <Button type="submit" size="lg" icon={<Search aria-hidden className="size-6" />}>Search</Button>
      </form>

      <div className="mb-8">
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
        <ServiceGrid>{[0, 1, 2].map((key) => <div key={key} className="h-72 animate-pulse rounded-3xl bg-surface-tint" />)}</ServiceGrid>
      ) : visible.length === 0 ? (
        <EmptyState title="No services found"
          action={<Button variant="secondary" onClick={() => { setDraft(""); setSearch(""); chooseCategory("All"); }}>Show all services</Button>}>
          Try a different word, or show all services.
        </EmptyState>
      ) : (
        <>
          <p role="status" className="mb-4 text-lg text-ink-muted">{visible.length === 1 ? "1 service" : `${visible.length} services`}</p>
          <ServiceGrid>
            {visible.map((item) => <ServiceCard key={item.id} item={item} saved={isSaved(item.id)} onToggleSave={() => toggle(item.id)} />)}
          </ServiceGrid>
        </>
      )}
    </>
  );
}
