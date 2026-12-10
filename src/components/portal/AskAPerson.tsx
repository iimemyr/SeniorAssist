import { HandHelping, Phone, Users } from "lucide-react";
import type { ReactNode } from "react";
import { ncscContact } from "@/lib/benefits";
import { portalLinks, siteConfig } from "@/lib/site";
import { LinkButton } from "@/components/ui";

/**
 * A real way to reach a person, used on Home and on every request page.
 * There is no local office phone yet, so it says honestly what each way is: a written question to the office,
 * the office's own phone once it is set in site.ts, and the national office (NCSC) to call.
 * Stacked on phones and tablets; side by side from laptop width.
 */
export function AskAPerson({ title = "Need help? Ask a person", children, headingId = "person-heading" }: {
  title?: string;
  children?: ReactNode;
  headingId?: string;
}) {
  const ncscPhone = ncscContact.phones[0];
  return (
    <section aria-labelledby={headingId} className="rounded-3xl bg-surface p-6 ring-1 ring-line sm:p-7 lg:flex lg:items-center lg:justify-between lg:gap-8">
      <div className="flex items-start gap-4">
        <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary"><Users className="size-6" /></span>
        <div>
          <h2 id={headingId} className="font-display text-2xl font-semibold">{title}</h2>
          <p className="mt-1 max-w-prose text-lg text-ink-muted">
            {children ?? "Write to the office here, or call the National Commission of Senior Citizens. It is also fine to ask a family member to sit with you."}
          </p>
        </div>
      </div>
      <div className="mt-5 flex flex-wrap gap-3 lg:mt-0 lg:shrink-0">
        <LinkButton href={portalLinks.askOffice} variant="secondary" className="max-sm:w-full" icon={<HandHelping aria-hidden className="size-5" />}>Ask the office in writing</LinkButton>
        {siteConfig.helpPhone && (
          <a href={`tel:${siteConfig.helpPhone.replace(/[^\d+]/g, "")}`}
            className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-primary bg-surface px-5 text-lg font-semibold text-primary hover:bg-primary-tint max-sm:w-full">
            <Phone aria-hidden className="size-5" />Call the office <span className="tabular-nums">{siteConfig.helpPhone}</span>
          </a>
        )}
        <a href={`tel:${ncscPhone.replace(/[^\d+]/g, "")}`}
          className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border-2 border-primary bg-surface px-5 text-lg font-semibold text-primary hover:bg-primary-tint max-sm:w-full">
          <Phone aria-hidden className="size-5" />Call NCSC <span className="tabular-nums">{ncscPhone}</span>
        </a>
      </div>
    </section>
  );
}
