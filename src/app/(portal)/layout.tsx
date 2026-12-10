import { AdminRedirect } from "@/components/portal/AdminRedirect";
import { PortalBottomBar, PortalHeader } from "@/components/portal/PortalChrome";

/** Shared frame for the senior portal: same header, navigation and footer on every page. Admins are sent to /admin. */
export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <AdminRedirect>
      <div className="flex min-h-screen flex-col bg-bg text-ink">
        <a href="#main" className="sr-only rounded-xl bg-primary px-5 py-3 text-lg font-semibold text-white focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-30">
          Skip to main content
        </a>
        <PortalHeader />
        <p className="hidden border-b border-line px-6 py-3 font-display text-lg font-semibold print:block">
          SeniorAssist · Please check requirements with the office before you go
        </p>
        <main id="main" className="mx-auto w-full max-w-6xl flex-1 px-4 py-5 sm:px-6 sm:py-10">{children}</main>
        <footer className="portal-bottompad border-t border-line pt-6 text-center text-base text-ink-muted print:hidden">
          SeniorAssist · Please check requirements with the office responsible for each service · Student project
        </footer>
        <PortalBottomBar />
      </div>
    </AdminRedirect>
  );
}
