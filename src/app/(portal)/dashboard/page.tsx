"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BadgePercent, Check, HandHelping, LogIn, Megaphone, MessageSquareText, RefreshCw, Search, Star, X } from "lucide-react";
import type { AssistanceRequest, RequestStatus } from "@/lib/models";
import { useSession } from "@/lib/useSession";
import { useAnnouncements, useMyRequests, useSavedServices, useServices } from "@/lib/portalData";
import { formatLongDate, shortReference } from "@/lib/format";
import { nextStepText, trackerSteps } from "@/lib/requestStatus";
import { rememberReturnPath } from "@/lib/returnPath";
import { portalLinks } from "@/lib/site";
import { Button, LinkButton } from "@/components/ui";
import { ServiceCard, ServiceGrid } from "@/components/portal/ServiceCard";
import { NoticeText } from "@/components/portal/NoticeText";
import { AskAPerson } from "@/components/portal/AskAPerson";

/** The request that matters most right now: one still moving (approved, then in review, then waiting), else the newest. */
const activeOrder: RequestStatus[] = ["approved", "in_review", "pending"];
function mostActive(list: AssistanceRequest[]) {
  for (const status of activeOrder) {
    const found = list.find((item) => item.status === status);
    if (found) return found;
  }
  return list[0];
}

/** "Maria" from "Maria Luisa Santos"; keeps a short form like "Ma." with the next name ("Ma. Luisa"). */
function greetingName(fullName: string | undefined) {
  const words = fullName?.trim().split(/\s+/) ?? [];
  if (words.length === 0 || !words[0]) return "";
  return words[0].endsWith(".") && words[1] ? `${words[0]} ${words[1]}` : words[0];
}

/** "Step 2 of 4: In review" with a bar of steps, drawn for the pine box. The current step is the marigold one. */
function JourneyOnPine({ status }: { status: RequestStatus }) {
  const steps = trackerSteps(status);
  const position = steps.findIndex((step) => step.state === "current" || step.state === "declined");
  const stepNumber = position === -1 ? steps.length : position + 1;
  return (
    <div>
      <p className="text-xl">Step {stepNumber} of {steps.length}: <strong>{steps[stepNumber - 1].label}</strong></p>
      {/* Done: white. Now: marigold. Declined: pale red with an X. Not yet: an outline, still visible on pine. */}
      <div aria-hidden className="mt-3 flex max-w-md gap-2">
        {steps.map((step) => (
          <span key={step.label} className={`flex h-4 flex-1 items-center justify-center rounded-full ${
            step.state === "done" ? "bg-white" :
            step.state === "current" ? "bg-accent" :
            step.state === "declined" ? "bg-status-declined-bg text-status-declined" : "border-2 border-white/70"}`}>
            {step.state === "declined" && <X className="size-3.5" strokeWidth={3} />}
          </span>
        ))}
      </div>
      <ol className="mt-2 hidden max-w-md grid-cols-4 gap-2 text-base sm:grid" aria-hidden>
        {steps.map((step) => <li key={step.label} className={step.state === "todo" ? "" : "font-semibold"}>{step.label}</li>)}
      </ol>
    </div>
  );
}

export default function DashboardPage() {
  const router = useRouter();
  const { user, loading: sessionLoading } = useSession();
  const requests = useMyRequests(user?.id);
  const services = useServices();
  const news = useAnnouncements(2);
  const { saved, isSaved, toggle } = useSavedServices();
  const [today, setToday] = useState("");

  // Home for visitors who are not logged in is the front page; this page is for account holders.
  useEffect(() => {
    if (!sessionLoading && !user) router.replace("/");
  }, [sessionLoading, user, router]);

  // The date is shown only in the browser, so it is today's date where the person is.
  useEffect(() => {
    queueMicrotask(() => setToday(formatLongDate(new Date())));
  }, []);

  const name = greetingName(user?.user_metadata?.full_name as string | undefined);
  const checking = sessionLoading || Boolean(user && requests.loading);
  const latest = mostActive(requests.data);
  const others = requests.data.length - 1;
  const finished = latest && (latest.status === "completed" || latest.status === "declined");
  const savedServices = services.data.filter((item) => saved.includes(item.id));


  return (
    <div className="space-y-12">
      <div>
        <h1 className="break-words font-display text-4xl font-semibold lg:text-5xl">{name ? `Hello, ${name}` : "Welcome"}</h1>
        <p className="mt-2 min-h-8 text-xl text-ink-muted">{today && `Today is ${today}.`}</p>
      </div>

      {/* The one most useful next step: where the person's request is, and what happens next. */}
      <div className="space-y-4">
        <section aria-labelledby="next-heading" className="relative min-h-72 overflow-hidden rounded-3xl bg-primary p-7 text-white sm:p-8 lg:p-10">
          <div aria-hidden className="absolute -right-20 -top-24 size-72 rounded-full bg-primary-strong" />
          {checking || !user ? (
            <p id="next-heading" role="status" className="relative text-2xl">Checking your requests…</p>
          ) : user && requests.error ? (
            <div className="relative" role="alert">
              <h2 id="next-heading" className="font-display text-3xl font-semibold">We could not check your requests right now</h2>
              <p className="mt-3 max-w-2xl text-xl">This is usually a connection problem. Please try again in a moment.</p>
              <Button variant="onDark" size="lg" className="mt-6" onClick={requests.reload} icon={<RefreshCw aria-hidden className="size-6" />}>Try again</Button>
            </div>
          ) : latest ? (
            <div className="relative">
              <h2 id="next-heading" className="break-words font-display text-3xl font-semibold lg:text-4xl">{latest.service_type}</h2>
              <p className="mt-2 text-lg">Sent {formatLongDate(latest.created_at)} · Reference <strong className="tabular-nums">{shortReference(latest.id)}</strong></p>
              <p className="mt-1 text-base">Give this reference number if you call or visit the office.</p>
              <div className="mt-6"><JourneyOnPine status={latest.status} /></div>
              <p className="mt-5 max-w-2xl text-xl">{nextStepText[latest.status]}</p>
              {latest.staff_reply?.trim() && (
                <div className="mt-5 max-w-2xl rounded-2xl bg-primary-strong p-4 ring-1 ring-white/25">
                  <p className="flex items-center gap-2 text-base font-bold">
                    <MessageSquareText aria-hidden className="size-5 shrink-0" />Reply from the office
                  </p>
                  <p className="mt-1.5 line-clamp-3 whitespace-pre-wrap break-words text-lg">{latest.staff_reply}</p>
                </div>
              )}
              <div className="mt-7 flex flex-wrap gap-3">
                <LinkButton href={`${portalLinks.requests}/${encodeURIComponent(String(latest.id))}`} variant="onDark" size="lg" className="max-sm:w-full"
                  icon={<ArrowRight aria-hidden className="size-6" />}>See this request</LinkButton>
                {latest.status === "declined" && (
                  <Link href={portalLinks.askOffice} className="inline-flex min-h-14 items-center gap-2 rounded-xl border-2 border-white px-6 text-xl font-semibold hover:bg-primary-strong max-sm:w-full max-sm:justify-center">
                    <HandHelping aria-hidden className="size-6" />Ask the office why
                  </Link>
                )}
                {finished && (
                  <Link href={portalLinks.services} className="inline-flex min-h-14 items-center gap-2 rounded-xl border-2 border-white px-6 text-xl font-semibold hover:bg-primary-strong max-sm:w-full max-sm:justify-center">
                    <Search aria-hidden className="size-6" />Find another service
                  </Link>
                )}
              </div>
              {others > 0 && (
                <Link href={portalLinks.requests} className="mt-5 inline-flex min-h-12 items-center gap-2 text-lg font-semibold underline underline-offset-4">
                  {others === 1 ? "You have 1 other request" : `You have ${others} other requests`}<ArrowRight aria-hidden className="size-5" />
                </Link>
              )}
            </div>
          ) : (
            <div className="relative">
              <h2 id="next-heading" className="max-w-2xl font-display text-3xl font-semibold lg:text-4xl">What do you need help with today?</h2>
              <p className="mt-4 max-w-2xl text-xl">Choose a service to read what it offers and what to bring. Then you can ask for help online.</p>
              <div className="mt-7 flex flex-wrap gap-3">
                <LinkButton href={portalLinks.services} variant="onDark" size="lg" className="max-sm:w-full" icon={<Search aria-hidden className="size-6" />}>Find a service</LinkButton>
                {!user && (
                  <Link href="/login" onClick={() => rememberReturnPath(portalLinks.dashboard)}
                    className="inline-flex min-h-14 items-center gap-2 rounded-xl border-2 border-white px-6 text-xl font-semibold hover:bg-primary-strong max-sm:w-full max-sm:justify-center">
                    <LogIn aria-hidden className="size-6" />Log in
                  </Link>
                )}
              </div>
            </div>
          )}
        </section>

        <AskAPerson />
      </div>

      {/* Two things the menu does not hold: what the law gives you (the page's warm moment), and your saved services. */}
      <div className="grid gap-4 md:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Link href={portalLinks.benefits} className="group rounded-3xl bg-accent-tint p-6 ring-1 ring-line transition-colors hover:ring-primary sm:p-7">
          <span className="flex items-center gap-3">
            <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-ink"><BadgePercent className="size-6" /></span>
            <span className="font-display text-2xl font-semibold text-ink">Your benefits at 60 and older</span>
          </span>
          <ul className="mt-4 space-y-1.5 text-lg text-ink">
            {["20% off and no VAT on medicines, fares and meals", "A free senior citizen ID", "A monthly pension if you have little or no income"].map((line) => (
              <li key={line} className="flex gap-2"><Check aria-hidden className="mt-1 size-5 shrink-0 text-primary" />{line}</li>
            ))}
          </ul>
          <span className="mt-4 inline-flex items-center gap-2 text-lg font-semibold text-primary underline underline-offset-4">
            See all your benefits<ArrowRight aria-hidden className="size-5 transition-transform group-hover:translate-x-0.5" />
          </span>
        </Link>
        <Link href={portalLinks.saved} className="group flex flex-col rounded-3xl bg-surface p-6 ring-1 ring-line transition-colors hover:bg-primary-tint hover:ring-primary sm:p-7">
          <span className="flex items-center gap-3">
            <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary"><Star className="size-6" /></span>
            <span className="font-display text-2xl font-semibold text-ink">Saved services</span>
          </span>
          <span className="mt-3 flex-1 text-lg text-ink-muted">
            {saved.length === 0
              ? "Nothing saved yet. Press “Save” on any service to keep it here."
              : saved.length === 1 ? "1 service saved on this phone or computer." : `${saved.length} services saved on this phone or computer.`}
          </span>
          <span className="mt-4 inline-flex items-center gap-2 text-lg font-semibold text-primary underline underline-offset-4">
            {saved.length === 0 ? "Find a service to save" : "Open saved services"}<ArrowRight aria-hidden className="size-5" />
          </span>
        </Link>
      </div>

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
        {news.error ? (
          <div role="alert" className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface p-6 ring-1 ring-line">
            <p className="text-lg">We could not load the news right now.</p>
            <Button variant="secondary" onClick={news.reload} icon={<RefreshCw aria-hidden className="size-5" />}>Try again</Button>
          </div>
        ) : news.data.length === 0 ? (
          <p role="status" className="rounded-2xl bg-surface p-6 text-lg text-ink-muted ring-1 ring-line">{news.loading ? "Loading news…" : "There is no news right now."}</p>
        ) : (
          <ul className="grid gap-5 md:grid-cols-2">
            {news.data.map((item) => (
              <li key={item.id} className="rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line">
                <p className="flex items-center gap-2 text-base text-ink-muted"><Megaphone aria-hidden className="size-5 text-primary" /><time dateTime={item.created_at}>{formatLongDate(item.created_at)}</time></p>
                <h3 className="mt-2 break-words font-display text-2xl font-semibold">{item.title}</h3>
                <NoticeText text={item.body} className="mt-2 line-clamp-3 text-lg" />
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
