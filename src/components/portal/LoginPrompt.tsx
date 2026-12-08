"use client";

import { LogIn } from "lucide-react";
import { EmptyState, LinkButton } from "@/components/ui";
import { rememberReturnPath } from "@/lib/returnPath";

/** Shown on pages that need an account. Logging in or signing up from here brings the person back. */
export function LoginPrompt({ title, children }: { title: string; children: React.ReactNode }) {
  const remember = () => rememberReturnPath(window.location.pathname + window.location.search);
  return (
    <EmptyState icon={<LogIn aria-hidden className="size-8" />} title={title}
      action={
        <div className="flex flex-wrap justify-center gap-3">
          <LinkButton href="/login" size="lg" onClick={remember}>Log in</LinkButton>
          <LinkButton href="/signup" size="lg" variant="secondary" onClick={remember}>Create a free account</LinkButton>
        </div>
      }>
      {children}
    </EmptyState>
  );
}
