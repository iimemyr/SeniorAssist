"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, ClipboardList, LifeBuoy, Megaphone, Search, Star, type LucideIcon } from "lucide-react";
import { useSession } from "@/lib/useSession";
import { useAnnouncements, useMyRequests, useSavedServices, useServices } from "@/lib/portalData";
import { formatLongDate } from "@/lib/format";
import { portalLinks } from "@/lib/site";
import { LinkButton, StatusBadge } from "@/components/ui";
import { ServiceCard, ServiceGrid } from "@/components/portal/ServiceCard";

export default function DashboardPage() {
  const { user, loading: sessionLoading } = useSession();
  const requests = useMyRequests(user?.id);
  const services = useServices();
  const news = useAnnouncements(2);
  const { saved, isSaved, toggle } = useSavedServices();
  const [today, setToday] = useState("");

  // The date is shown only in the browser, so it is today's date where the person is.
  useEffect(() => {
    queueMicrotask(() => setToday(formatLongDate(new Date())));
  }, []);

  const firstName = (user?.user_metadata?.full_name as string | undefined)?.trim().split(/\s+/)[0];
  const latest = requests.data[0];
  const savedServices = services.data.filter((item) => saved.includes(item.id));

  const tiles: { href: string; label: string; detail: string; icon: LucideIcon }[] = [
    { href: portalLinks.services, label: "Find a service", detail: `${services.data.length || "All"} services to read about`, icon: Search },
    { href: portalLinks.requests, label: "My requests", detail: user ? `${requests.data.length} sent so far` : "Log in to see them", icon: ClipboardList },
    { href: portalLinks.saved, label: "Saved services", detail: `${saved.length} saved on this device`, icon: Star },
    { href: portalLinks.help, label: "Get help", detail: "Questions and answers", icon: LifeBuoy },
  ];

  return (
    <div className="space-y-12">
      <div>
        <h1 className="font-display text-4xl font-semibold sm:text-5xl">{firstName ? `Hello, ${firstName}` : "Welcome"}</h1>
        <p className="mt-2 min-h-8 text-xl text-ink-muted">{today && `Today is ${today}.`}</p>
      </div>

      {/* The one most useful next step. */}
      <section aria-labelledby="next-heading" className="relative overflow-hidden rounded-3xl bg-primary p-8 text-white sm:p-10">
        <div aria-hidden className="absolute -right-20 -top-24 size-72 rounded-full bg-primary-strong" />
        <div aria-hidden className="relative mb-5 h-1.5 w-20 rounded-full bg-accent" />
        {sessionLoading || (user && requests.loading) ? (
          <p id="next-heading" className="relative text-2xl">Loading…</p>
        ) : latest ? (
          <div className="relative">
            <h2 id="next-heading" className="font-display text-3xl font-semibold sm:text-4xl">Your latest request</h2>
            <p className="mt-4 text-xl">{latest.service_type}, sent {formatLongDate(latest.created_at)}</p>
            <StatusBadge status={latest.status} className="mt-4" />
            <div className="mt-7">
              <LinkButton href={portalLinks.requests} variant="onDark" size="lg" icon={<ArrowRight aria-hidden className="size-6" />}>See my requests</LinkButton>
            </div>
          </div>
        ) : (
          <div className="relative">
            <h2 id="next-heading" className="max-w-2xl font-display text-3xl font-semibold sm:text-4xl">What do you need help with today?</h2>
            <p className="mt-4 max-w-2xl text-xl">Choose a service to read what it offers and what to bring. Then you can ask for help online.</p>
            <div className="mt-7 flex flex-wrap gap-4">
              <LinkButton href={portalLinks.services} variant="onDark" size="lg" icon={<Search aria-hidden className="size-6" />}>Find a service</LinkButton>
              {!user && (
                <Link href="/login" className="inline-flex min-h-14 items-center rounded-xl border-2 border-white px-7 text-xl font-semibold hover:bg-primary-strong">Log in</Link>
              )}
            </div>
          </div>
        )}
      </section>

      <nav aria-label="Shortcuts">
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,14rem),1fr))] gap-4">
          {tiles.map((tile) => (
            <li key={tile.href}>
              <Link href={tile.href} className="flex h-full items-center gap-4 rounded-2xl bg-surface p-5 shadow-sm ring-1 ring-line transition-colors hover:bg-primary-tint hover:ring-primary">
                <span aria-hidden className="flex size-14 shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary"><tile.icon className="size-7" /></span>
                <span>
                  <span className="block text-xl font-bold text-ink">{tile.label}</span>
                  <span className="block text-base text-ink-muted">{tile.detail}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      {savedServices.length > 0 && (
        <section aria-labelledby="saved-heading">
          <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
            <h2 id="saved-heading" className="font-display text-3xl font-semibold">Your saved services</h2>
            <LinkButton href={portalLinks.saved} variant="secondary">See all saved</LinkButton>
          </div>
          <ServiceGrid>
            {savedServices.slice(0, 3).map((item) => <ServiceCard key={item.id} item={item} saved={isSaved(item.id)} onToggleSave={() => toggle(item.id)} />)}
          </ServiceGrid>
        </section>
      )}

      <section aria-labelledby="news-heading">
        <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
          <h2 id="news-heading" className="font-display text-3xl font-semibold">Latest news</h2>
          <LinkButton href={portalLinks.announcements} variant="secondary">Read all news</LinkButton>
        </div>
        {news.data.length === 0 ? (
          <p className="rounded-2xl bg-surface p-6 text-lg text-ink-muted ring-1 ring-line">{news.loading ? "Loading news…" : "There is no news right now."}</p>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {news.data.map((item) => (
              <li key={item.id} className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line">
                <p className="flex items-center gap-2 text-base text-ink-muted"><Megaphone aria-hidden className="size-5 text-accent-strong" /><time dateTime={item.created_at}>{formatLongDate(item.created_at)}</time></p>
                <h3 className="mt-2 font-display text-2xl font-semibold">{item.title}</h3>
                <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-lg">{item.body}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
