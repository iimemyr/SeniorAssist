"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { ArrowLeft, CircleCheck, Contrast, KeyRound, LogIn, LogOut, Type, UserPlus, UserRound } from "lucide-react";
import type { ReactNode } from "react";
import { useSession } from "@/lib/useSession";
import { portalLinks } from "@/lib/site";
import { rememberReturnPath } from "@/lib/returnPath";
import { settingsReturnPath, type TextSize } from "@/lib/textSize";
import { Button, ContrastToggle, LinkButton, PageHeader, TextSizeControl } from "@/components/ui";
import { textSizeOptions } from "@/components/ui/TextSizeControl";

/**
 * One setting. Phones: the icon sits beside the name and the sentence uses the full width.
 * Wider screens: name and sentence on the left, the choices on the right.
 */
function SettingRow({ icon, title, id, children, control }: { icon: ReactNode; title: string; id: string; children: ReactNode; control: ReactNode }) {
  return (
    <section aria-labelledby={id} className="grid gap-5 p-6 sm:p-8 md:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] md:items-center md:gap-10">
      <div>
        <div className="flex items-center gap-3">
          <span aria-hidden className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary-tint text-primary [&>svg]:size-6">{icon}</span>
          <h2 id={id} className="font-display text-2xl font-semibold">{title}</h2>
        </div>
        <p className="mt-2 max-w-prose text-lg text-ink-muted">{children}</p>
      </div>
      {control}
    </section>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const { user, loading, signOut } = useSession();
  const [saved, setSaved] = useState("");
  const name = (user?.user_metadata?.full_name as string | undefined) || user?.email;
  const remember = () => rememberReturnPath(portalLinks.settings);

  function sizeChanged(size: TextSize) {
    const word = textSizeOptions.find((option) => option.size === size)?.word.toLowerCase() ?? "normal";
    setSaved(`Saved. Every page now uses ${word} text.`);
  }

  function done() {
    // Back to the page they came from: remembered when they pressed Settings, or the page before this one on this site.
    let path = settingsReturnPath();
    if (path === "/" && document.referrer.startsWith(window.location.origin)) {
      const previous = document.referrer.slice(window.location.origin.length);
      if (previous && !previous.startsWith("/settings")) path = previous;
    }
    router.push(path);
  }

  return (
    <>
      <PageHeader title="Settings" description="Make the words easier to read. Your choices are saved on this phone or computer and work on every page." />

      <div className="divide-y divide-line overflow-hidden rounded-3xl bg-surface shadow-sm ring-1 ring-line">
        <SettingRow id="text-size-heading" icon={<Type />} title="Text size"
          control={<TextSizeControl showLabel={false} onChange={sizeChanged} />}>
          Choose a bigger size if the words are hard to read. The page changes as soon as you press a button.
        </SettingRow>
        <SettingRow id="contrast-heading" icon={<Contrast />} title="Colors"
          control={<ContrastToggle onChange={(high) => setSaved(high ? "Saved. Every page now uses high contrast: black words on pure white." : "Saved. Every page now uses the normal colors.")} />}>
          Choose high contrast if the words look faint or blurry: black words on pure white, with stronger lines around buttons and boxes.
        </SettingRow>
      </div>

      {/* What just happened, in words, and read aloud. Then one clear way back. */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
        <p role="status" className="flex items-center gap-2 text-lg font-semibold text-status-approved empty:hidden">
          {saved && <><CircleCheck aria-hidden className="size-6 shrink-0" />{saved}</>}
        </p>
        <Button size="lg" onClick={done} className="ml-auto max-sm:w-full" icon={<ArrowLeft aria-hidden className="size-6" />}>
          Done, go back
        </Button>
      </div>
      <p className="mt-3 max-w-prose text-base text-ink-muted">Helping someone? Change these on the phone or computer they use.</p>

      <section aria-labelledby="account-heading" className="mt-10 rounded-3xl bg-surface-tint p-6 sm:p-8">
        <h2 id="account-heading" className="font-display text-2xl font-semibold">Your account</h2>
        {loading ? (
          <p className="mt-3 text-lg text-ink-muted">Loading…</p>
        ) : user ? (
          <>
            <p className="mt-3 flex items-center gap-3 text-lg">
              <UserRound aria-hidden className="size-6 shrink-0 text-primary" />
              <span>Logged in as <strong>{name}</strong></span>
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton href="/forgot-password" variant="secondary" icon={<KeyRound aria-hidden className="size-5" />}>Change my password</LinkButton>
              <Button variant="secondary" onClick={() => void signOut()} icon={<LogOut aria-hidden className="size-5" />}>Log out</Button>
            </div>
          </>
        ) : (
          <>
            <p className="mt-3 max-w-prose text-lg">You are not logged in. Log in to ask for help and follow your requests.</p>
            <div className="mt-6 flex flex-wrap gap-3">
              <LinkButton href="/login" onClick={remember} icon={<LogIn aria-hidden className="size-5" />}>Log in</LinkButton>
              <LinkButton href="/signup" variant="secondary" onClick={remember} icon={<UserPlus aria-hidden className="size-5" />}>Create a free account</LinkButton>
            </div>
          </>
        )}
      </section>
    </>
  );
}
