"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, Building2, Check, ChevronRight, CircleCheck, HandHelping, Info, LifeBuoy, RefreshCw, Share2, UserRound } from "lucide-react";
import { useSavedServices, useService } from "@/lib/portalData";
import { checklistText, useChecklist } from "@/lib/checklist";
import { useSession } from "@/lib/useSession";
import { portalLinks } from "@/lib/site";
import { Alert, Button, EmptyState, LinkButton, Loading, PageHeader } from "@/components/ui";
import { SaveButton } from "@/components/portal/ServiceCard";

/** Older way to copy: select hidden text and run the copy command. Returns false if the browser refuses. */
function copyWithSelection(text: string) {
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.cssText = "position:fixed;top:0;left:0;opacity:0";
  document.body.appendChild(area);
  area.select();
  let copied = false;
  try {
    copied = document.execCommand("copy");
  } catch {
    copied = false;
  }
  area.remove();
  return copied;
}

const back = (
  <Link href={portalLinks.services} className="inline-flex min-h-12 items-center gap-2 rounded-xl px-2 text-lg font-semibold text-primary underline underline-offset-4 print:hidden">
    <ArrowLeft aria-hidden className="size-5" />Services
  </Link>
);

/** A short list with a round pine mark before each line (who can get it, what it offers). */
function MarkedList({ items, icon }: { items: string[]; icon: React.ReactNode }) {
  return (
    <ul className="mt-5 divide-y divide-line border-y border-line">
      {items.map((line) => (
        <li key={line} className="flex gap-4 py-4 text-xl">
          <span aria-hidden className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary [&>svg]:size-5">{icon}</span>
          <span className="max-w-prose">{line}</span>
        </li>
      ))}
    </ul>
  );
}

export default function ServiceDetailPage() {
  const { id } = useParams<{ id: string }>();
  const service = useService(id);
  const { user } = useSession();
  const { isSaved, toggle } = useSavedServices();
  const checklist = useChecklist(id);
  const [shareNote, setShareNote] = useState("");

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

  const eligibility = item.eligibility ?? [];
  const total = item.requirements.length;
  const ready = item.requirements.filter((requirement) => checklist.ticked.includes(requirement)).length;
  const allReady = total > 0 && ready === total;

  /** Phones open their own share sheet (Messenger, SMS…); elsewhere the list is copied to paste in a message. */
  async function shareList() {
    if (!item) return;
    const text = checklistText(item.title, item.requirements, checklist.ticked, item.office);
    try {
      if (navigator.share) {
        await navigator.share({ title: `What to bring for ${item.title}`, text });
        setShareNote("");
        return;
      }
      await navigator.clipboard.writeText(text);
      setShareNote("Copied. You can paste the list in a message to your family.");
    } catch (error) {
      // Closing the share sheet is not a problem.
      if ((error as Error)?.name === "AbortError") return;
      // Some browsers block the clipboard; the older copy command still works in most of them.
      setShareNote(copyWithSelection(text)
        ? "Copied. You can paste the list in a message to your family."
        : "We could not copy the list on this device. Please write it down or take a photo of it.");
    }
  }

  return (
    <article>
      {/* Where you are: Services › topic. */}
      <nav aria-label="Breadcrumb" className="print:hidden">
        <ol className="flex flex-wrap items-center gap-1 text-lg">
          <li>{back}</li>
          {/* Phones show only the way back, so the trail never wraps onto two lines. */}
          <li aria-hidden className="max-sm:hidden"><ChevronRight className="size-5 text-ink-muted" /></li>
          <li className="max-sm:hidden">
            <Link href={portalLinks.category(item.category)} className="inline-flex min-h-12 items-center rounded-xl px-2 font-semibold text-primary underline underline-offset-4">{item.category}</Link>
          </li>
        </ol>
      </nav>

      <header className="relative mt-3 overflow-hidden rounded-[2rem] bg-surface p-6 shadow-sm ring-1 ring-line sm:p-9 lg:p-12">
        <span aria-hidden className="absolute right-10 top-10 hidden size-32 items-center justify-center rounded-[2rem] bg-primary-tint text-7xl md:flex lg:right-14 lg:top-12 lg:size-36 lg:text-8xl">
          {item.icon}
        </span>

        <div className="relative md:pr-44 lg:pr-52">
          <span aria-hidden className="flex size-16 items-center justify-center rounded-2xl bg-primary-tint text-4xl md:hidden">{item.icon}</span>
          <h1 className="mt-4 hyphens-auto break-words font-display text-4xl font-semibold md:mt-0 lg:text-5xl">{item.title}</h1>
          <p className="mt-4 max-w-prose text-xl text-ink-muted">{item.description}</p>
          <div className="mt-7 flex flex-wrap gap-3 print:hidden">
            <LinkButton href={portalLinks.newRequest(item.id)} size="lg" className="w-full max-sm:px-4 sm:w-auto" icon={<HandHelping aria-hidden className="size-6" />}>Ask for help with this</LinkButton>
            <SaveButton saved={isSaved(item.id)} onClick={() => toggle(item.id)} />
          </div>
          {/* What happens after pressing the button, before anyone has to find out. */}
          <p className="mt-4 flex max-w-prose items-start gap-2 text-lg text-ink-muted print:hidden">
            <Info aria-hidden className="mt-1 size-5 shrink-0 text-primary" />
            {user
              ? "This sends a help request to the office (you do not upload ID papers here). They can reply in My requests or call you about what to bring and where to go."
              : "You will need a free account. You do not upload ID papers here — the office replies in My requests or calls you."}
          </p>
        </div>
      </header>

      <div className="mt-10 grid gap-x-12 gap-y-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] lg:items-start">
        <div className="space-y-10 lg:col-start-1">
          {eligibility.length > 0 && (
            <section aria-labelledby="who-heading">
              <h2 id="who-heading" className="font-display text-3xl font-semibold">Who can get this</h2>
              <MarkedList items={eligibility} icon={<UserRound />} />
            </section>
          )}

          <section aria-labelledby="offers-heading">
            <h2 id="offers-heading" className="font-display text-3xl font-semibold">What this service offers</h2>
            {item.details.length === 0
              ? <p className="mt-4 max-w-prose text-lg text-ink-muted">The office has not listed the details yet. Please ask them what this service can do for you.</p>
              : <MarkedList items={item.details} icon={<Check />} />}
          </section>
        </div>

        {/* The checklist: pine green so it stands out; it counts what is ready and remembers it on this device. */}
        <section aria-labelledby="bring-heading" className="bg-chrome rounded-[2rem] p-6 text-white sm:p-8 lg:sticky lg:top-28 lg:col-start-2 lg:row-span-2 lg:row-start-1">
          <h2 id="bring-heading" className="font-display text-3xl font-semibold">What to bring</h2>
          {total === 0 ? (
            <p className="mt-3 text-lg">The office has not listed what to bring yet. Please ask them for their current list before you go.</p>
          ) : (
            <>
              <p className="mt-2 text-lg print:hidden">Tick each one as you get it ready before you visit the office. This device remembers your ticks.</p>
              <div className="mt-5 print:hidden" aria-hidden>
                <div className="h-3 overflow-hidden rounded-full bg-chrome-strong">
                  <div className="h-full rounded-full bg-accent transition-[width] duration-200 ease-out" style={{ width: `${(ready / total) * 100}%` }} />
                </div>
              </div>
              <p role="status" className="mt-2 text-lg font-bold print:hidden">
                {allReady ? (
                  <span className="inline-flex items-center gap-2"><CircleCheck aria-hidden className="size-6" />Everything is ready</span>
                ) : `${ready} of ${total} ready`}
              </p>
              <ul className="mt-4 space-y-1">
                {item.requirements.map((requirement) => {
                  const done = checklist.ticked.includes(requirement);
                  return (
                    <li key={requirement}>
                      <label className="flex min-h-12 cursor-pointer items-start gap-4 rounded-xl px-2 py-2.5 text-lg hover:bg-chrome-strong">
                        <input type="checkbox" checked={done} className="mt-0.5 size-7 shrink-0 accent-white" onChange={() => checklist.toggle(requirement)} />
                        <span className={done ? "line-through decoration-2" : ""}>{requirement}</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
              <button type="button" onClick={() => void shareList()}
                className="mt-5 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-white px-5 text-lg font-semibold transition-colors hover:bg-chrome-strong print:hidden">
                <Share2 aria-hidden className="size-5" />Send this list to family
              </button>
              <p role="status" className="mt-2 text-lg empty:hidden">{shareNote}</p>
            </>
          )}
          <LinkButton href={portalLinks.newRequest(item.id)} variant="onDark" size="lg" className="mt-4 w-full print:hidden"
            icon={<HandHelping aria-hidden className="size-6" />}>Ask for help with this</LinkButton>
        </section>

        <section aria-labelledby="where-heading" className="rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-7 lg:col-start-1">
          <div className="flex gap-4">
            <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary"><Building2 className="size-6" /></span>
            <div>
              <h2 id="where-heading" className="font-display text-2xl font-semibold">Where to ask</h2>
              <p className="mt-1 text-xl font-semibold">{item.office || "Your local Office for Senior Citizens Affairs (OSCA)"}</p>
              <p className="mt-2 text-lg text-ink-muted">Rules and requirements can change. Please check with the office before you go.</p>
              <Link href={portalLinks.help} className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-xl text-lg font-semibold text-primary underline underline-offset-4 print:hidden">
                <LifeBuoy aria-hidden className="size-5" />Need help? Ask a person
              </Link>
            </div>
          </div>
        </section>
      </div>
    </article>
  );
}
