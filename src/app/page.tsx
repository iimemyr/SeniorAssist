import Link from "next/link";
import { ArrowRight, Check, ClipboardList, HeartHandshake, MessageCircleQuestion, Phone, Search, Send } from "lucide-react";
import { AuthActions } from "@/components/landing/AuthActions";
import { HeroPreview } from "@/components/landing/HeroPreview";
import { LatestAnnouncements } from "@/components/landing/LatestAnnouncements";
import { ServiceCategories } from "@/components/landing/ServiceCategories";
import { LinkButton } from "@/components/ui";
import { PortalBottomBar, PortalHeader } from "@/components/portal/PortalChrome";
import { portalLinks, siteConfig } from "@/lib/site";

const steps = [
  { icon: Search, title: "Find the service", text: "Read what each service offers, who it is for, and what to bring." },
  { icon: Send, title: "Send a request", text: "Ask the office for help or guidance using your name and phone number. No document uploads needed." },
  { icon: ClipboardList, title: "Follow its progress", text: "Read the office's reply and see when your request is in review, approved, or completed." },
];

const promises = ["Free to use", "Nothing to install", "Large, easy-to-read text"];

const footerLinks = [
  { href: portalLinks.services, label: "Services" },
  { href: portalLinks.benefits, label: "Benefits for senior citizens" },
  { href: portalLinks.announcements, label: "News" },
  { href: portalLinks.help, label: "Help" },
  { href: portalLinks.settings, label: "Settings" },
];

export default function LandingPage() {
  return (
    <div className="portal-bottompad-page flex min-h-screen flex-col bg-bg text-ink">
      <a href="#main" className="sr-only rounded-xl bg-primary px-5 py-3 text-lg font-semibold text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-10">
        Skip to main content
      </a>

      <PortalHeader />

      <main id="main" className="flex-1">
        {/* Hero */}
        <section className="overflow-x-clip">
          <div className="mx-auto grid max-w-6xl items-center gap-14 px-4 py-6 sm:px-6 sm:py-12 lg:grid-cols-[1.1fr_1fr] lg:py-20">
            <div>
              <p className="hidden items-center gap-2 rounded-full bg-accent-tint px-4 py-2 sm:inline-flex text-base font-semibold text-accent-strong">
                <HeartHandshake aria-hidden className="size-5" />
                For senior citizens and their families
              </p>
              <h1 className="font-display text-4xl font-semibold leading-tight sm:mt-5 lg:mt-6 xl:text-6xl">
                Help for senior citizens, in one{" "}
                <span className="whitespace-nowrap rounded-xl bg-accent px-2">friendly</span> place
              </h1>
              <p className="mt-6 max-w-xl text-xl text-ink-muted">
                Find out about pensions, health care, IDs and other services. See what to bring, ask the office for help online, and follow your request until it is done.
              </p>
              <div className="mt-9">
                <AuthActions />
              </div>
              <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-lg text-ink">
                {promises.map((promise) => (
                  <li key={promise} className="flex items-center gap-2">
                    <Check aria-hidden className="size-5 text-primary" />{promise}
                  </li>
                ))}
              </ul>
            </div>
            {/* An illustration of the tracker. Shown beside the words on wide screens only; below that it would push "How it works" (which says the same) a full screen down. */}
            <div className="hidden pb-8 lg:block">
              <HeroPreview />
            </div>
          </div>
        </section>

        {/* How it works */}
        <section aria-labelledby="how-heading" className="bg-surface py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <h2 id="how-heading" className="font-display text-3xl font-semibold lg:text-4xl">How it works</h2>
            <p className="mt-3 max-w-prose text-xl text-ink-muted">Three simple steps. You can stop and come back at any time.</p>
            {/* Tablets: each step is one wide row, so the words are not squeezed into three narrow columns. */}
            <ol className="mt-8 grid gap-5 lg:mt-10 lg:grid-cols-3 lg:gap-6">
              {steps.map((step, index) => (
                <li key={step.title} className="relative rounded-3xl bg-bg p-7 ring-1 ring-line md:flex md:items-start md:gap-6 md:p-6 lg:block lg:p-7">
                  <div className="flex shrink-0 items-center gap-4">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-full bg-accent font-display text-2xl font-semibold text-ink">
                      <span className="sr-only">Step </span>{index + 1}
                    </span>
                    <step.icon aria-hidden className="size-8 text-primary" />
                  </div>
                  <div>
                    <h3 className="mt-5 font-display text-2xl font-semibold md:mt-1.5 lg:mt-5">{step.title}</h3>
                    <p className="mt-2 text-lg text-ink-muted">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Services */}
        <section aria-labelledby="services-heading" className="py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="services-heading" className="font-display text-3xl font-semibold lg:text-4xl">Services you can ask about</h2>
                <p className="mt-3 max-w-prose text-xl text-ink-muted">Choose a topic to see the services, what they offer, and what to bring.</p>
              </div>
              <LinkButton href={portalLinks.services} variant="secondary" icon={<ArrowRight aria-hidden className="size-5" />}>See all services</LinkButton>
            </div>
            <ServiceCategories />
          </div>
        </section>

        {/* News */}
        <section id="news" aria-labelledby="news-heading" className="scroll-mt-28 bg-surface-tint py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 id="news-heading" className="font-display text-3xl font-semibold lg:text-4xl">Latest news</h2>
                <p className="mt-3 max-w-prose text-xl text-ink-muted">Announcements from the office.</p>
              </div>
              <LinkButton href={portalLinks.announcements} variant="secondary" icon={<ArrowRight aria-hidden className="size-5" />}>Read all news</LinkButton>
            </div>
            <LatestAnnouncements />
          </div>
        </section>

        {/* Help */}
        <section aria-labelledby="help-heading" className="py-16 lg:py-20">
          <div className="mx-auto max-w-6xl px-4 sm:px-6">
            <div className="grid items-center gap-8 rounded-[2rem] bg-accent-tint p-8 sm:p-10 md:grid-cols-[auto_1fr] md:items-start lg:grid-cols-[auto_1fr_auto] lg:items-center lg:p-12">
              <span aria-hidden className="flex size-16 items-center justify-center rounded-full bg-accent text-ink lg:size-20">
                {siteConfig.helpPhone ? <Phone className="size-10" /> : <MessageCircleQuestion className="size-10" />}
              </span>
              <div>
                <h2 id="help-heading" className="font-display text-3xl font-semibold">Need help using this site?</h2>
                <p className="mt-3 max-w-prose text-xl text-ink">
                  It is fine to ask a family member to sit with you. You can also ask {siteConfig.helpOffice}.
                </p>
                {siteConfig.helpPhone && (
                  <p className="mt-4 text-2xl font-bold text-ink">
                    Call <a href={`tel:${siteConfig.helpPhone.replace(/[^\d+]/g, "")}`} className="text-primary underline underline-offset-4">{siteConfig.helpPhone}</a>
                    {siteConfig.helpHours && <span className="mt-1 block text-lg font-normal text-ink-muted">{siteConfig.helpHours}</span>}
                  </p>
                )}
              </div>
              <LinkButton href={portalLinks.help} size="lg" className="justify-self-start md:col-start-2 lg:col-start-auto">Read common questions</LinkButton>
            </div>
          </div>
        </section>
      </main>

      <footer className="bg-chrome text-white">
        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_1fr]">
          <div>
            <p className="font-display text-2xl font-semibold">SeniorAssist</p>
            <p className="mt-3 max-w-prose text-lg">
              Service information and assistance requests for senior citizens. Information here is general. Please check eligibility and requirements with the office responsible for each service.
            </p>
          </div>
          <nav aria-label="Footer" className="flex flex-col items-start gap-1 md:items-end">
            {footerLinks.map((link) => (
              <Link key={link.label} href={link.href} className="inline-flex min-h-12 items-center rounded-xl px-3 text-lg font-semibold underline underline-offset-4 hover:bg-chrome-strong">
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
        <div className="border-t border-white/20">
          <p className="mx-auto max-w-6xl px-4 py-5 text-base sm:px-6">SeniorAssist · Student project</p>
        </div>
      </footer>
      <PortalBottomBar />
    </div>
  );
}
