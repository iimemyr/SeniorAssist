"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { BookOpenText, ClipboardList, LayoutDashboard, LogOut, Megaphone, Users, type LucideIcon } from "lucide-react";
import { useSession } from "@/lib/useSession";
import { useAdmin } from "@/components/admin/AdminProvider";
import { DisplayMenu } from "@/components/ui";

type Item = { href: string; label: string; icon: LucideIcon; exact?: boolean; showPending?: boolean };

const items: Item[] = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/requests", label: "Requests", icon: ClipboardList, showPending: true },
  { href: "/admin/services", label: "Services", icon: BookOpenText },
  { href: "/admin/announcements", label: "News", icon: Megaphone },
  { href: "/admin/users", label: "Users", icon: Users },
];

/** Admin frame: navy sidebar on wide screens, a navy top bar with wrapping buttons on small ones. */
export function AdminShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useSession();
  const { pendingCount } = useAdmin();
  const name = user?.user_metadata?.full_name || user?.email;

  async function logOut() {
    await signOut();
    router.push("/login");
  }

  const nav = (
    <ul className="flex flex-wrap gap-1 lg:flex-col">
      {items.map((item) => {
        const active = item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
        return (
          <li key={item.href}>
            <Link href={item.href} aria-current={active ? "page" : undefined}
              className={`flex min-h-12 items-center gap-3 rounded-xl px-4 font-semibold transition-colors ${active ? "bg-surface text-primary-strong" : "text-white hover:bg-chrome-strong"}`}>
              <item.icon aria-hidden className="size-5" />
              <span className="flex-1">{item.label}</span>
              {item.showPending && pendingCount !== null && pendingCount > 0 && (
                <span className="rounded-full bg-accent px-2.5 py-0.5 text-sm font-bold text-ink">
                  {pendingCount}<span className="sr-only"> waiting</span>
                </span>
              )}
            </Link>
          </li>
        );
      })}
    </ul>
  );

  return (
    <div className="min-h-screen bg-bg text-ink lg:flex">
      <a href="#admin-main" className="sr-only rounded-xl bg-primary px-5 py-3 font-semibold text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50">
        Skip to main content
      </a>
      <aside className="bg-chrome text-white lg:sticky lg:top-0 lg:z-20 lg:flex lg:h-screen lg:w-64 lg:shrink-0 lg:flex-col">
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-4 lg:block lg:px-5 lg:py-6">
          <Link href="/admin" className="flex min-h-12 items-center gap-3">
            <span className="font-display text-2xl font-semibold">SeniorAssist</span>
            <span className="rounded-md bg-accent px-2 py-0.5 text-sm font-bold tracking-wide text-ink">ADMIN</span>
          </Link>
          <div className="ml-auto flex items-center gap-3 lg:hidden">
            <button type="button" onClick={() => void logOut()}
              className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-white/70 px-4 font-semibold hover:bg-chrome-strong">
              <LogOut aria-hidden className="size-5" />Log out
            </button>
            <DisplayMenu onDark textSize={false} />
          </div>
        </div>
        <nav aria-label="Admin" className="border-t border-white/20 px-3 py-3 lg:flex-1 lg:border-t-0 lg:px-3">{nav}</nav>
        <div className="hidden border-t border-white/20 p-4 lg:block">
          <p className="truncate text-sm text-white/90">Signed in as</p>
          <p className="truncate font-semibold">{name}</p>
          <div className="mt-3"><DisplayMenu onDark textSize={false} openUpward /></div>
          <button type="button" onClick={() => void logOut()}
            className="mt-3 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl border-2 border-white/70 px-4 font-semibold hover:bg-chrome-strong">
            <LogOut aria-hidden className="size-5" />Log out
          </button>
        </div>
      </aside>
      <main id="admin-main" className="min-w-0 flex-1 px-4 py-6 pb-28 sm:px-8 sm:py-8">{children}</main>
    </div>
  );
}
