import Link from "next/link";
import { HeartHandshake, Home, LifeBuoy, Search } from "lucide-react";
import { LinkButton } from "@/components/ui";
import { portalLinks } from "@/lib/site";

/** Shown for any address that does not exist: never a dead end, always a way home. */
export default function NotFound() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-bg px-4 py-10 text-ink">
      <div className="w-full max-w-xl rounded-[2rem] bg-surface p-7 text-center shadow-sm ring-1 ring-line sm:p-10">
        <Link href="/" className="mx-auto inline-flex min-h-12 items-center gap-2.5 rounded-xl">
          <span aria-hidden className="flex size-10 items-center justify-center rounded-full bg-primary text-white"><HeartHandshake className="size-6" /></span>
          <span className="font-display text-xl font-semibold">SeniorAssist</span>
        </Link>
        <h1 className="mt-6 font-display text-3xl font-semibold lg:text-4xl">We could not find that page</h1>
        <p className="mx-auto mt-3 max-w-prose text-lg text-ink-muted">The address may be mistyped, or the page was moved. These will help you continue.</p>
        <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
          <LinkButton href="/" size="lg" icon={<Home aria-hidden className="size-6" />}>Go to the front page</LinkButton>
          <LinkButton href={portalLinks.services} size="lg" variant="secondary" icon={<Search aria-hidden className="size-6" />}>Find a service</LinkButton>
        </div>
        <Link href={portalLinks.help} className="mt-6 inline-flex min-h-12 items-center gap-2 text-lg font-semibold text-primary underline underline-offset-4">
          <LifeBuoy aria-hidden className="size-5" />Get help
        </Link>
      </div>
    </main>
  );
}
