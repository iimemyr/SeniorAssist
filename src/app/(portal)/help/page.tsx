"use client";

import { useState } from "react";
import { MessageCircleQuestion, Phone } from "lucide-react";
import { faqs } from "@/lib/faqs";
import { siteConfig } from "@/lib/site";
import { Card, PageHeader, TextField } from "@/components/ui";

export default function HelpPage() {
  const [search, setSearch] = useState("");
  const visible = faqs.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(search.trim().toLowerCase()));

  return (
    <>
      <PageHeader title="Help" description="Answers to common questions, and who to ask when you need a person." />

      <section aria-labelledby="ask-heading" className="mb-10 flex flex-col items-start gap-5 rounded-3xl bg-accent-tint p-7 sm:flex-row sm:p-8">
        <span aria-hidden className="flex size-16 shrink-0 items-center justify-center rounded-full bg-accent text-ink">
          {siteConfig.helpPhone ? <Phone className="size-8" /> : <MessageCircleQuestion className="size-8" />}
        </span>
        <div className="min-w-0 flex-1">
          <h2 id="ask-heading" className="font-display text-2xl font-semibold">Talk to a person</h2>
          <p className="mt-2 max-w-prose text-xl">It is fine to ask a family member to help you. You can also ask {siteConfig.helpOffice}.</p>
          {siteConfig.helpPhone && (
            <p className="mt-3 text-2xl font-bold">
              Call <a href={`tel:${siteConfig.helpPhone.replace(/[^\d+]/g, "")}`} className="text-primary underline underline-offset-4">{siteConfig.helpPhone}</a>
              {siteConfig.helpHours && <span className="mt-1 block text-lg font-normal text-ink-muted">{siteConfig.helpHours}</span>}
            </p>
          )}
        </div>
      </section>

      <section aria-labelledby="faq-heading">
        <h2 id="faq-heading" className="font-display text-3xl font-semibold">Common questions</h2>
        <div className="my-6 max-w-xl">
          <TextField label="Search the questions" type="search" value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>
        <div className="space-y-3">
          {visible.map((item) => (
            <details key={item.question} className="group rounded-2xl bg-surface shadow-sm ring-1 ring-line">
              <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-6 py-4 text-xl font-semibold [&::-webkit-details-marker]:hidden">
                {item.question}
                <span aria-hidden className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-tint text-2xl text-primary">
                  <span className="group-open:hidden">+</span><span className="hidden group-open:inline">−</span>
                </span>
              </summary>
              <p className="max-w-prose px-6 pb-6 text-lg">{item.answer}</p>
            </details>
          ))}
          {visible.length === 0 && <p className="rounded-2xl bg-surface p-6 text-lg text-ink-muted ring-1 ring-line">No questions match. Try a different word.</p>}
        </div>
      </section>

      <section aria-labelledby="about-heading" className="mt-12">
        <Card className="p-7">
          <h2 id="about-heading" className="font-display text-2xl font-semibold">About SeniorAssist</h2>
          <p className="mt-3 max-w-prose text-lg">
            SeniorAssist helps senior citizens and their families find service information and follow their assistance requests.
            Information here is general. Please check eligibility and requirements with the office responsible for each service.
          </p>
        </Card>
      </section>
    </>
  );
}
