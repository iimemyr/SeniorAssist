"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ClipboardList, HeartHandshake, House, LifeBuoy, LogIn, LogOut, Megaphone, Search, Star, type LucideIcon } from "lucide-react";
import { useSession } from "@/lib/useSession";
import { portalLinks } from "@/lib/site";
import { rememberReturnPath } from "@/lib/returnPath";
import { DisplayMenu } from "@/components/ui";

type NavItem = { href: string; label: string; short: string; icon: LucideIcon; match: string[]; inBottomBar: boolean };

const items: NavItem[] = [
  { href: portalLinks.dashboard, label: "Home", short: "Home", icon: House, match: ["/dashboard"], inBottomBar: true },
  { href: portalLinks.services, label: "Services", short: "Services", icon: Search, match: ["/services"], inBottomBar: true },
  { href: portalLinks.requests, label: "My requests", short: "Requests", icon: ClipboardList, match: ["/requests"], inBottomBar: true },
  { href: portalLinks.saved, label: "Saved", short: "Saved", icon: Star, match: ["/saved"], inBottomBar: false },
  { href: portalLinks.announcements, label: "News", short: "News", icon: Megaphone, match: ["/announcements"], inBottomBar: true },
  { href: portalLinks.help, label: "Help", short: "Help", icon: LifeBuoy, match: ["/help"], inBottomBar: true },
];

function isActive(pathname: string, item: NavItem) {
  return item.match.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

/** Top bar for every portal page: logo, who is signed in, the Accessibility button and labeled navigation. */
export function PortalHeader() {
  const pathname = usePathname();
  const { user, loading, signOut } = useSession();
  const name = user?.user_metadata?.full_name || user?.email;

  return (
    <header className="print:hidden">
      <div className="bg-chrome text-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-2 gap-y-2 px-4 py-1.5 sm:gap-x-6 sm:gap-y-3 sm:px-6 sm:py-3">
          <Link href="/" className="inline-flex min-h-12 items-center gap-1.5 sm:gap-3">
            <span aria-hidden className="flex size-8 items-center justify-center rounded-full bg-surface text-primary sm:size-10">
              <HeartHandshake className="size-6" />
            </span>
            <span className="font-display text-lg font-semibold sm:text-2xl">SeniorAssist</span>
          </Link>
          <div className="ml-auto flex items-center gap-1.5 sm:gap-3">
            {name && <span className="hidden text-lg sm:inline">Signed in as <strong>{name}</strong></span>}
            {!loading && (user ? (
              <button type="button" onClick={() => void signOut()}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-white/70 px-3 text-lg font-semibold hover:bg-chrome-strong sm:px-4">
                <LogOut aria-hidden className="hidden size-5 sm:block" />Log out
              </button>
            ) : (
              <Link href="/login" onClick={() => rememberReturnPath(window.location.pathname + window.location.search)}
                className="inline-flex min-h-12 items-center gap-2 rounded-xl bg-surface px-3 text-lg font-semibold text-primary-strong hover:bg-accent-tint sm:px-4">
                <LogIn aria-hidden className="hidden size-5 sm:block" />Log in
              </Link>
            ))}
            <DisplayMenu onDark />
          </div>
        </div>

        <nav aria-label="Main" className="hidden border-t border-white/20 md:block">
          <ul className="mx-auto flex max-w-6xl flex-wrap gap-1 px-4 py-2 sm:px-6">
            {items.map((item) => {
              const active = isActive(pathname, item);
              return (
                <li key={item.href}>
                  <Link href={item.href} aria-current={active ? "page" : undefined}
                    className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-4 text-lg transition-colors ${active ? "bg-surface font-bold text-primary-strong" : "font-medium text-white hover:bg-chrome-strong"}`}>
                    <item.icon aria-hidden className="size-6" />{item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>
    </header>
  );
}

/** Phones: a bar fixed to the bottom of the screen, each button with an icon and a word. */
export function PortalBottomBar() {
  const pathname = usePathname();
  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-20 border-t border-line bg-surface shadow-[0_-2px_8px_rgb(0_0_0/0.06)] md:hidden print:hidden">
      <ul className="grid grid-cols-5">
        {items.filter((item) => item.inBottomBar).map((item) => {
          const active = isActive(pathname, item);
          return (
            <li key={item.href}>
              <Link href={item.href} aria-current={active ? "page" : undefined}
                className={`flex min-h-16 flex-col items-center justify-center gap-0.5 px-0.5 py-2 text-[min(0.875rem,3.9vw)] leading-tight ${active ? "bg-primary-tint font-bold text-primary-strong" : "font-medium text-ink"}`}>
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
