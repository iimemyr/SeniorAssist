"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Building2, Check, HandHelping, Printer, RefreshCw } from "lucide-react";
import { useSavedServices, useService } from "@/lib/portalData";
import { portalLinks } from "@/lib/site";
import { Alert, Button, Card, EmptyState, LinkButton, Loading, PageHeader } from "@/components/ui";
import { SaveButton } from "@/components/portal/ServiceCard";

export default function ServiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const service = useService(id);
  const { isSaved, toggle } = useSavedServices();
  const [ticked, setTicked] = useState<string[]>([]);

  const back = (
    <Link href={portalLinks.services} className="inline-flex min-h-12 items-center gap-2 rounded-xl px-2 text-lg font-semibold text-primary underline underline-offset-4 print:hidden">
      <ArrowLeft aria-hidden className="size-5" />Back to services
    </Link>
  );

  if (service.loading) {
    return <>{back}<div className="mt-6"><Loading label="Loading this service…" height="h-96" /></div></>;
  }
  if (service.error) {
    return <>{back}<div className="mt-6"><PageHeader title="Service" /></div><Alert tone="error" title="We could not load this service right now."
      action={<Button variant="secondary" onClick={service.reload} icon={<RefreshCw aria-hidden className="size-5" />}>Try again</Button>} /></>;
  }
  const item = service.data;
  if (!item) {
    return <>{back}<div className="mt-6"><PageHeader title="Service" /><EmptyState title="We could not find this service"
      action={<LinkButton href={portalLinks.services}>See all services</LinkButton>}>It may have been removed or renamed.</EmptyState></div></>;
  }

  const saved = isSaved(item.id);
  const actions = (
    <div className="flex flex-wrap gap-3 print:hidden">
      <LinkButton href={portalLinks.newRequest(item.id)} size="lg" icon={<HandHelping aria-hidden className="size-6" />}>Ask for help with this</LinkButton>
      <SaveButton saved={saved} onClick={() => toggle(item.id)} />
      <Button variant="secondary" onClick={() => window.print()} icon={<Printer aria-hidden className="size-5" />}>Print this page</Button>
    </div>
  );

  return (
    <article>
      {back}
      <header className="mt-3 flex flex-col items-start gap-4 sm:mt-6 sm:flex-row sm:gap-5">
        <span aria-hidden className="hidden size-20 shrink-0 items-center justify-center rounded-3xl bg-primary-tint text-5xl sm:flex">{item.icon}</span>
        <div className="min-w-0 flex-1">
          <p className="text-lg font-semibold text-primary">{item.category}</p>
          <h1 className="hyphens-auto break-words font-display text-4xl font-semibold sm:text-5xl">{item.title}</h1>
          <p className="mt-3 max-w-prose text-xl text-ink-muted">{item.description}</p>
        </div>
      </header>

      <div className="mt-8">{actions}</div>

      <div className="mt-10 grid gap-6 lg:grid-cols-2">
        <Card className="p-7">
          <h2 className="font-display text-2xl font-semibold">What this service offers</h2>
          {item.details.length === 0 && <p className="mt-4 text-lg text-ink-muted">The office has not listed the details yet. Please ask them what this service can do for you.</p>}
          <ul className="mt-4 space-y-3">
            {item.details.map((detail) => (
              <li key={detail} className="flex gap-3 text-lg">
                <Check aria-hidden className="mt-1 size-6 shrink-0 text-primary" />{detail}
              </li>
            ))}
          </ul>
        </Card>

        <Card className="p-7">
          <h2 className="font-display text-2xl font-semibold">What to bring</h2>
          {item.requirements.length === 0
            ? <p className="mt-4 text-lg text-ink-muted">The office has not listed what to bring yet. Please ask them for their current list before you go.</p>
            : <p className="mt-1 text-base text-ink-muted print:hidden">Tick each item as you get it ready.</p>}
          <ul className="mt-4 space-y-2">
            {item.requirements.map((requirement) => {
              const done = ticked.includes(requirement);
              return (
                <li key={requirement}>
                  <label className="flex min-h-12 cursor-pointer items-start gap-4 rounded-xl px-2 py-2 text-lg hover:bg-primary-tint">
                    <input type="checkbox" checked={done} className="mt-0.5 size-7 shrink-0 accent-primary"
                      onChange={() => setTicked(done ? ticked.filter((value) => value !== requirement) : [...ticked, requirement])} />
                    <span className={done ? "text-ink-muted line-through" : ""}>{requirement}</span>
                  </label>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <section aria-labelledby="where-heading" className="mt-6 flex gap-4 rounded-3xl bg-primary-tint p-7 text-primary-strong">
        <Building2 aria-hidden className="mt-1 size-8 shrink-0" />
        <div>
          <h2 id="where-heading" className="font-display text-2xl font-semibold">Where to ask</h2>
          <p className="mt-2 text-xl">{item.office}</p>
        </div>
      </section>

      <p className="mt-6 text-lg text-ink-muted">Rules and requirements can change. Please check with the office before you go.</p>

      <div className="mt-8">{actions}</div>
    </article>
  );
}
