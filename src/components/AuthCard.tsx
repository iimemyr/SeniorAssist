import Link from "next/link";
import { ArrowLeft, HeartHandshake, LifeBuoy, Phone, Settings } from "lucide-react";
import type { ReactNode } from "react";
import { portalLinks, siteConfig } from "@/lib/site";


function Logo({ onDark = false }: { onDark?: boolean }) {
  return (
    <Link href="/" className="inline-flex min-h-12 items-center gap-2.5 rounded-xl">
      <span aria-hidden className={`flex size-10 items-center justify-center rounded-full ${onDark ? "bg-surface text-primary" : "bg-primary text-white"}`}>
        <HeartHandshake className="size-6" />
      </span>
      <span className={`font-display text-xl font-semibold ${onDark ? "text-white" : "text-ink"}`}>SeniorAssist</span>
    </Link>
  );
}

/** "Having trouble?" with a way to a person: the office phone once it is set, and always the Help page. */
function HelpLine({ onDark = false }: { onDark?: boolean }) {
  const link = onDark ? "text-white" : "text-primary";
  return (
    <div className="text-lg">
      <p><strong>Having trouble?</strong> It is fine to ask a family member to help you.</p>
      {siteConfig.helpPhone && (
        <a href={`tel:${siteConfig.helpPhone.replace(/[^\d+]/g, "")}`} className={`mt-2 inline-flex min-h-12 items-center gap-2 font-bold underline underline-offset-4 ${link}`}>
          <Phone aria-hidden className="size-5" />Call {siteConfig.helpPhone}
        </a>
      )}
      <Link href={portalLinks.help} className={`mt-1 flex min-h-12 w-fit items-center gap-2 font-semibold underline underline-offset-4 ${link}`}>
        <LifeBuoy aria-hidden className="size-5" />Get help
      </Link>
    </div>
  );
}

/**
 * Shared frame for the login, signup and password pages.
 * Tablets and laptops: a pine welcome panel with the logo and name beside the form.
 * Phones: the logo and the form. The help line sits under the form on every screen.
 */
export function AuthCard({ title, description, children, footer }: { title: string; description: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <main className="flex min-h-screen flex-col items-center bg-bg px-4 py-6 text-ink sm:px-6 sm:py-10">
      <div className="mb-5 flex w-full max-w-5xl flex-wrap items-center justify-between gap-3">
        <Link href="/" className="inline-flex min-h-12 items-center gap-2 rounded-xl px-2 text-lg font-semibold text-primary underline underline-offset-4">
          <ArrowLeft aria-hidden className="size-5" />Back to home
        </Link>
        <Link href={portalLinks.settings} className="ml-auto inline-flex min-h-12 items-center gap-2 rounded-xl px-3 text-lg font-semibold text-ink hover:bg-primary-tint">
          <Settings aria-hidden className="size-6" />Settings
        </Link>
      </div>

      <div className="grid w-full max-w-lg overflow-hidden rounded-[2rem] bg-surface shadow-[0_18px_40px_-24px_rgb(11_70_66/0.45)] ring-1 ring-line md:max-w-5xl md:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)]">
        {/*
          Welcome panel (tablets and laptops): the logo and name with a marigold sun rising behind them,
          ringed like a circle of helping hands. It plays once (under a second) and then stays still,
          so nothing keeps moving beside the form. Reduced-motion settings show the still picture.
        */}
        <aside className="bg-chrome relative hidden min-h-[34rem] items-center justify-center overflow-hidden p-10 text-white md:flex">
          <div aria-hidden className="auth-sun absolute -bottom-40 left-[calc(50%_-_13rem)] size-[26rem] rounded-full bg-accent" />
          <div aria-hidden className="absolute -bottom-52 left-1/2 size-[34rem] -translate-x-1/2 rounded-full border-[3px] border-white/25" />
          <div aria-hidden className="auth-ring absolute left-1/2 top-[42%] size-[17rem] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white/30" style={{ animationDelay: "120ms" }} />
          <div aria-hidden className="auth-ring absolute left-1/2 top-[42%] size-[24rem] -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/20" style={{ animationDelay: "220ms" }} />
          <div aria-hidden className="auth-ring absolute left-[14%] top-[16%] size-5 rounded-full bg-accent-tint" style={{ animationDelay: "380ms" }} />
          <div aria-hidden className="auth-ring absolute right-[16%] top-[26%] size-3 rounded-full bg-white" style={{ animationDelay: "440ms" }} />
          <div aria-hidden className="auth-ring absolute right-[24%] top-[60%] size-8 rounded-full bg-chrome-strong" style={{ animationDelay: "320ms" }} />

          <Link href="/" className="auth-mark relative -mt-16 flex flex-col items-center gap-5 rounded-3xl p-4 text-center">
            <span aria-hidden className="flex size-28 items-center justify-center rounded-full bg-surface text-primary shadow-[0_18px_40px_-16px_rgb(0_0_0/0.45)] lg:size-32">
              <HeartHandshake className="size-14 lg:size-16" />
            </span>
            <span className="font-display text-4xl font-semibold lg:text-5xl">SeniorAssist</span>
          </Link>
        </aside>

        <div className="p-6 sm:p-10 lg:p-12">
          <div className="md:hidden"><Logo /></div>
          <h1 className="mt-5 font-display text-3xl font-semibold md:mt-0 lg:text-4xl">{title}</h1>
          <p className="mt-2 text-lg text-ink-muted">{description}</p>
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-8 border-t border-line pt-6 text-center text-lg">{footer}</div>}
          {/* Help inside the card on every screen, never far below the form. */}
          <div className="mt-6 rounded-2xl bg-surface-tint p-5"><HelpLine /></div>
        </div>
      </div>
    </main>
  );
}
