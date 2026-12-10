"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight, HandHelping, Mail, Phone, RotateCcw, Users } from "lucide-react";
import { faqs, type Faq } from "@/lib/faqs";
import { ncscContact } from "@/lib/benefits";
import { portalLinks, siteConfig } from "@/lib/site";
import { Button, Card, LinkButton, PageHeader, TextField } from "@/components/ui";

/** Words of a text, lower case: "Senior's ID-card" → ["senior's", "id", "card"]. */
const wordsOf = (text: string) => text.toLowerCase().split(/[^\p{L}\p{N}₱%']+/u).filter(Boolean);

/**
 * A question matches when every typed word is the start of one of its words (question, answer or keywords).
 * "id" finds "ID" but not "valid"; "pens" already finds "pension" while typing.
 */
function matches(item: Faq, query: string) {
  const typed = wordsOf(query);
  if (typed.length === 0) return true;
  const words = wordsOf(`${item.question} ${item.answer} ${(item.keywords ?? []).join(" ")}`);
  return typed.every((word) => words.some((candidate) => candidate.startsWith(word)));
}

/** A row that calls or emails, with the action in words; at least 56px tall. */
function ContactRow({ href, icon, action, value }: { href: string; icon: React.ReactNode; action: string; value: string }) {
  return (
    <a href={href} className="flex min-h-14 flex-wrap items-center gap-x-3 gap-y-0.5 rounded-xl bg-surface px-4 py-2 text-lg ring-1 ring-line hover:ring-primary">
      <span aria-hidden className="text-primary [&>svg]:size-6">{icon}</span>
      <span className="font-bold">{action}</span>
      <span className="break-all font-semibold text-primary underline underline-offset-4">{value}</span>
    </a>
  );
}

export default function HelpPage() {
  const [search, setSearch] = useState("");
  const query = search.trim();
  const visible = faqs.filter((item) => matches(item, query));
  const helpPhone = siteConfig.helpPhone;

  return (
    <>
      <PageHeader title="Help" description="Talk to a person, or find a quick answer below." />

      {/* The page's first job: a real way to reach someone, using only contacts that exist. */}
      <section aria-labelledby="ask-heading" className="mb-10 rounded-3xl bg-accent-tint p-6 sm:p-8">
        <div className="flex items-center gap-4">
          <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-ink sm:size-14">
            <Users className="size-6 sm:size-7" />
          </span>
          <h2 id="ask-heading" className="font-display text-2xl font-semibold sm:text-3xl">Talk to a person</h2>
        </div>

        {helpPhone && (
          <p className="mt-5 text-2xl font-bold">
            Call <a href={`tel:${helpPhone.replace(/[^\d+]/g, "")}`} className="text-primary underline underline-offset-4">{helpPhone}</a>
            {siteConfig.helpHours && <span className="mt-1 block text-lg font-normal text-ink-muted">{siteConfig.helpHours}</span>}
          </p>
        )}

        <div className="mt-5 grid gap-6 lg:grid-cols-2 lg:gap-10">
          <div>
            <h3 className="text-xl font-bold">Ask the office here</h3>
            <p className="mt-1 max-w-prose text-lg">Send a short message, even if you are not sure which service you need. The office replies in My requests.</p>
            <LinkButton href={portalLinks.askOffice} size="lg" className="mt-4 w-full max-sm:px-4 sm:w-auto" icon={<HandHelping aria-hidden className="size-6" />}>
              Send a question
            </LinkButton>
            <p className="mt-4 max-w-prose text-lg">It is also fine to ask a family member to sit with you, or to visit {siteConfig.helpOffice}.</p>
          </div>
          <div>
            <h3 className="text-xl font-bold">National office for senior citizens</h3>
            <p className="mt-1 text-lg">The National Commission of Senior Citizens (NCSC), central office.</p>
            <div className="mt-4 space-y-2">
              <ContactRow href={`mailto:${ncscContact.email}`} icon={<Mail />} action="Email" value={ncscContact.email} />
              {ncscContact.phones.map((phone) => (
                <ContactRow key={phone} href={`tel:${phone.replace(/[^\d+]/g, "")}`} icon={<Phone />} action="Call" value={phone} />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="font-display text-3xl font-semibold">Common questions</h2>
        <form role="search" className="my-6 max-w-xl" onSubmit={(event) => event.preventDefault()}>
          <TextField label="Search the questions" type="search" value={search} autoComplete="off" enterKeyHint="search"
            hint="Type a word, like pension, ID or bigger text. The list changes as you type."
            onChange={(event) => setSearch(event.target.value)} />
        </form>

        {/* Read out by screen readers whenever the list changes. */}
        <p role="status" className="mb-4 text-lg text-ink-muted empty:hidden">
          {query && visible.length > 0 ? `${visible.length === 1 ? "1 question matches" : `${visible.length} questions match`} “${query}”.` : ""}
        </p>

        {visible.length > 0 ? (
          <div className="space-y-3">
            {visible.map((item) => (
              <details key={item.question} className="group rounded-2xl bg-surface shadow-sm ring-1 ring-line open:ring-primary">
                <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-xl font-semibold [&::-webkit-details-marker]:hidden">
                  {item.question}
                  <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-tint text-2xl text-primary">
                    <span className="group-open:hidden">+</span><span className="hidden group-open:inline">−</span>
                  </span>
                </summary>
                <div className="px-6 pb-6">
                  <p className="max-w-prose text-lg">{item.answer}</p>
                  {item.links && (
                    <div className="mt-4 flex flex-wrap gap-3">
                      {item.links.map((link) => (
                        <LinkButton key={link.href + link.label} href={link.href} variant="secondary" icon={<ArrowRight aria-hidden className="size-5" />}>
                          {link.label}
                        </LinkButton>
                      ))}
                    </div>
                  )}
                </div>
              </details>
            ))}
          </div>
        ) : (
          // Nothing found is never a dead end: show everything again, or ask a person.
          <div role="status" className="rounded-2xl bg-surface p-6 ring-1 ring-line">
            <p className="text-xl font-semibold">No questions match “{query}”.</p>
            <p className="mt-1 text-lg text-ink-muted">Try one short word, like pension or ID. Or ask the office; they can answer any question.</p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Button variant="secondary" onClick={() => setSearch("")} icon={<RotateCcw aria-hidden className="size-5" />}>Show all questions</Button>
              <LinkButton href={portalLinks.askOffice} icon={<HandHelping aria-hidden className="size-5" />}>Ask the office</LinkButton>
            </div>
          </div>
        )}
      </section>

      <section aria-labelledby="about-heading" className="mt-12">
        <Card className="p-7">
          <h2 id="about-heading" className="font-display text-2xl font-semibold">About SeniorAssist</h2>
          <p className="mt-3 max-w-[52ch] text-lg">
            SeniorAssist helps senior citizens and their families find service information and follow their requests for help.
            Information here is general, so please check eligibility and requirements with the office responsible for each service.
          </p>
          <Link href={portalLinks.benefits} className="mt-3 inline-flex min-h-12 items-center gap-2 text-lg font-semibold text-primary underline underline-offset-4">
            Read about your benefits<ArrowRight aria-hidden className="size-5" />
          </Link>
        </Card>
      </section>
    </>
  );
}
