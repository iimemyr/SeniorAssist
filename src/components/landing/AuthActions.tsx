"use client";

import { ArrowRight, LayoutDashboard, Search, ShieldCheck, UserPlus } from "lucide-react";
import { useSession } from "@/lib/useSession";
import { portalLinks } from "@/lib/site";
import { LinkButton } from "@/components/ui";

/**
 * Buttons that change with who is signed in. Header: log in / dashboard. Hero: the main actions.
 * Administrators only get a way into the admin area; the senior portal is not for them.
 */
export function AuthActions({ place }: { place: "header" | "hero" }) {
  const { user, role } = useSession();

  if (user && role === "admin") {
    return (
      <LinkButton href="/admin" size={place === "hero" ? "lg" : "md"}
        icon={<ShieldCheck aria-hidden className={place === "hero" ? "size-6" : "size-5"} />}>
        Go to the admin area
      </LinkButton>
    );
  }

  if (place === "header") {
    return user ? (
      <LinkButton href={portalLinks.dashboard} size="header" icon={<LayoutDashboard aria-hidden className="hidden size-5 sm:block" />}>My dashboard</LinkButton>
    ) : (
      <div className="flex flex-wrap gap-3">
        <LinkButton href="/login" variant="secondary" size="header">Log in</LinkButton>
        {/* On phones the big "Create a free account" button below does this job. */}
        <div className="hidden sm:block"><LinkButton href="/signup">Create account</LinkButton></div>
      </div>
    );
  }

  return user ? (
    <div className="flex flex-wrap gap-4">
      <LinkButton href={portalLinks.dashboard} size="lg" icon={<ArrowRight aria-hidden className="size-6" />}>Go to my dashboard</LinkButton>
      <LinkButton href={portalLinks.services} size="lg" variant="secondary" icon={<Search aria-hidden className="size-6" />}>Find a service</LinkButton>
    </div>
  ) : (
    <div className="flex flex-wrap gap-4">
      <LinkButton href={portalLinks.services} size="lg" icon={<Search aria-hidden className="size-6" />}>Find a service</LinkButton>
      <LinkButton href="/signup" size="lg" variant="secondary" icon={<UserPlus aria-hidden className="size-6" />}>Create a free account</LinkButton>
    </div>
  );
}
