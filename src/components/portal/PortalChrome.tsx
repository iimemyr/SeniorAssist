"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BadgePercent, ClipboardList, HeartHandshake, House, LifeBuoy, LogIn, LogOut, Megaphone, Search, Settings, ShieldCheck, type LucideIcon } from "lucide-react";
import { useSession } from "@/lib/useSession";
import { portalLinks } from "@/lib/site";
import { rememberReturnPath } from "@/lib/returnPath";
import { rememberSettingsReturn } from "@/lib/textSize";

type NavItem = { href: string; label: string; short: string; icon: LucideIcon; match: string[] };

const home = (href: string): NavItem => ({ href, label: "Home", short: "Home", icon: House, match: ["/dashboard"] });
const services: NavItem = { href: portalLinks.services, label: "Services", short: "Services", icon: Search, match: ["/services", "/saved"] };
const requests: NavItem = { href: portalLinks.requests, label: "My requests", short: "Requests", icon: ClipboardList, match: ["/requests"] };
const benefits: NavItem = { href: portalLinks.benefits, label: "Benefits", short: "Benefits", icon: BadgePercent, match: ["/benefits"] };
const news: NavItem = { href: portalLinks.announcements, label: "News", short: "News", icon: Megaphone, match: ["/announcements"] };
const help: NavItem = { href: portalLinks.help, label: "Help", short: "Help", icon: LifeBuoy, match: ["/help"] };

/**
 * What the navigation offers depends on who is visiting. "My requests" needs an account,
 * so visitors who are not logged in never see it; their Home is the front page.
 */
function useNavItems() {
  const { user, role } = useSession();
  const signedIn = Boolean(user) && role !== "admin";
  const top = signedIn ? [home(portalLinks.dashboard), services, requests, benefits, news, help] : [home("/"), services, benefits, news, help];
  // Phones and tablets show five buttons at the bottom. Signed-in people find the news on their Home page.
  const bottom = signedIn ? [home(portalLinks.dashboard), services, requests, benefits, help] : top;
  return { top, bottom };
}

function isActive(pathname: string, item: NavItem) {
  if (pathname === item.href) return true;
  return item.match.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/** The account button at the right of the bar: log in, log out, or the way into the admin area. */
function AccountAction() {
  const { user, role, loading, signOut } = useSession();
  if (loading) return <span aria-hidden className="block h-12 w-24" />;

  const base = "inline-flex min-h-12 items-center gap-2 rounded-xl px-3 text-lg font-semibold transition-colors sm:px-4";
  if (user && role === "admin") {
    return (
      <Link href="/admin" className={`${base} bg-primary text-white hover:bg-primary-strong`}>
        <ShieldCheck aria-hidden className="hidden size-5 sm:block" />Admin area
      </Link>
    );
  }
  if (user) {
    return (
      <button type="button" onClick={() => void signOut()} className={`${base} border-2 border-line-strong text-ink hover:bg-primary-tint`}>
        <LogOut aria-hidden className="hidden size-5 sm:block" />Log out
      </button>
    );
  }
  return (
    <>
      <Link href="/login" onClick={() => rememberReturnPath(window.location.pathname + window.location.search)}
        className={`${base} border-2 border-primary text-primary-strong hover:bg-primary-tint`}>
        <LogIn aria-hidden className="hidden size-5 sm:block" />Log in
      </Link>
      {/* Phones and tablets get the big "Create a free account" button on the page itself. */}
      <Link href="/signup" onClick={() => rememberReturnPath(window.location.pathname + window.location.search)}
        className="hidden min-h-12 items-center rounded-xl bg-primary px-4 text-lg font-semibold text-white transition-colors hover:bg-primary-strong xl:inline-flex">
        Create account
      </Link>
    </>
  );
}

/**
 * One header for the front page and every portal page: a white bar floating on the cream page,
 * staying at the top while the page scrolls. The current page is a filled pine-green pill.
 */
export function PortalHeader() {
  const pathname = usePathname();
  const { top } = useNavItems();
  const onSettings = pathname === portalLinks.settings;

  return (
    <header className="sticky top-0 z-30 px-2 pt-2 sm:px-4 sm:pt-3 print:hidden">
      <div className="@container mx-auto flex max-w-6xl items-center gap-2 rounded-2xl bg-surface px-2 py-1.5 shadow-[0_8px_24px_-14px_rgb(11_70_66/0.45)] ring-1 ring-line sm:gap-3 sm:px-3">
        <Link href={top[0].href} className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-xl pr-2 pl-1 sm:gap-2.5">
          <span aria-hidden className="flex size-9 items-center justify-center rounded-full bg-primary text-white sm:size-10">
            <HeartHandshake className="size-5 sm:size-6" />
          </span>
          {/* Narrow bars (small phones, or big text): only the round mark shows; the name stays for screen readers. */}
          <span className="font-display text-lg font-semibold text-ink sm:text-xl @max-[22rem]:sr-only">SeniorAssist</span>
        </Link>

        <nav aria-label="Main" className="portal-topnav min-w-0 flex-1 justify-center">
          <ul className="flex items-center gap-0.5 xl:gap-1">
            {top.map((item) => {
              const active = isActive(pathname, item);
              return (
                <li key={item.label}>
                  <Link href={item.href} aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-12 items-center rounded-xl px-3 text-base whitespace-nowrap transition-colors xl:px-4 xl:text-lg ${active ? "bg-primary font-bold text-white" : "font-semibold text-ink hover:bg-primary-tint"}`}>
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
          {/* The gear always has its word: under it where space is tight (phones, and laptops with the full menu), beside it elsewhere. */}
          <Link href={portalLinks.settings} aria-current={onSettings ? "page" : undefined}
            onClick={() => { if (!onSettings) rememberSettingsReturn(window.location.pathname + window.location.search); }}
            className={`inline-flex min-h-12 min-w-12 flex-col items-center justify-center rounded-xl px-1.5 font-semibold leading-none transition-colors sm:flex-row sm:gap-2 sm:px-3 sm:text-lg sm:leading-normal lg:flex-col lg:gap-0 lg:px-1.5 lg:text-sm lg:leading-none xl:flex-row xl:gap-2 xl:px-3 xl:text-lg xl:leading-normal ${onSettings ? "bg-primary text-white" : "text-ink hover:bg-primary-tint"}`}>
            <Settings aria-hidden className="size-6 shrink-0" />
            <span className="mt-0.5 text-sm sm:mt-0 sm:text-lg lg:mt-0.5 lg:text-sm xl:mt-0 xl:text-lg">Settings</span>
          </Link>
          <AccountAction />
        </div>
      </div>
    </header>
  );
}

/** Phones and tablets: a bar fixed to the bottom of the screen, each button with an icon and a word. */
export function PortalBottomBar() {
  const pathname = usePathname();
  const { bottom } = useNavItems();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface pb-[env(safe-area-inset-bottom)] shadow-[0_-2px_8px_rgb(0_0_0/0.06)] portal-bottombar print:hidden">
      <ul className="grid grid-cols-5">
        {bottom.map((item) => {
          const active = isActive(pathname, item);
          return (
            <li key={item.label}>
              <Link href={item.href} aria-current={active ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 py-2 text-[min(0.875rem,4.4vw)] leading-tight ${active ? "bg-primary-tint font-bold text-primary-strong" : "font-medium text-ink"}`}>
                <item.icon aria-hidden className={`size-6 ${active ? "text-primary" : ""}`} />
                <span className="max-w-full truncate">{item.short}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
