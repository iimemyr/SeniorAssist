import Link from "next/link";
import { ArrowLeft, MessageCircleQuestion, Phone } from "lucide-react";
import type { ReactNode } from "react";
import { DisplayMenu } from "@/components/ui";
import { siteConfig } from "@/lib/site";

/** Shared frame for the login, signup and password pages, with a help line under the card. */
export function AuthCard({ title, description, children, footer }: { title: string; description: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center bg-bg px-4 py-8 text-ink sm:py-14">
      <div className="mb-6 flex w-full max-w-lg flex-wrap items-center justify-between gap-3">
        <Link href="/" className="inline-flex min-h-12 items-center gap-2 rounded-xl px-2 text-lg font-semibold text-primary underline underline-offset-4">
          <ArrowLeft aria-hidden className="size-5" />Back to home
        </Link>
        <div className="ml-auto"><DisplayMenu /></div>
      </div>
      <div className="w-full max-w-lg rounded-3xl bg-surface p-7 shadow-sm ring-1 ring-line sm:p-10">
        <p className="font-display text-2xl font-semibold text-primary">SeniorAssist</p>
        <h1 className="mt-4 font-display text-3xl font-semibold sm:text-4xl">{title}</h1>
        <p className="mt-2 text-lg text-ink-muted">{description}</p>
        <div className="mt-8">{children}</div>
        {footer && <div className="mt-8 border-t border-line pt-6 text-center text-lg">{footer}</div>}
      </div>
      <section aria-label="Help" className="mt-6 flex w-full max-w-lg items-start gap-4 rounded-3xl bg-accent-tint p-6">
        <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent text-ink">
          {siteConfig.helpPhone ? <Phone className="size-6" /> : <MessageCircleQuestion className="size-6" />}
        </span>
        <p className="text-lg">
          <strong>Having trouble?</strong> It is fine to ask a family member to help you, or ask {siteConfig.helpOffice}.
          {siteConfig.helpPhone && <> You can also call <a className="font-bold text-primary underline underline-offset-4" href={`tel:${siteConfig.helpPhone.replace(/[^\d+]/g, "")}`}>{siteConfig.helpPhone}</a>{siteConfig.helpHours && <> ({siteConfig.helpHours})</>}.</>}
        </p>
      </section>
    </main>
  );
}
