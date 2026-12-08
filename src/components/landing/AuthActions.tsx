"use client";

import { ArrowRight, LayoutDashboard, Search, UserPlus } from "lucide-react";
import { useSession } from "@/lib/useSession";
import { portalLinks } from "@/lib/site";
import { LinkButton } from "@/components/ui";

/** Buttons that change once someone is signed in: header shows log in / dashboard, hero shows the main actions. */
export function AuthActions({ place }: { place: "header" | "hero" }) {
  const { user, role } = useSession();

  if (place === "header") {
    return user ? (
      <div className="flex flex-wrap gap-3">
        {role === "admin" && <LinkButton href="/admin" variant="secondary">Admin area</LinkButton>}
        <LinkButton href={portalLinks.dashboard} icon={<LayoutDashboard aria-hidden className="size-5" />}>My dashboard</LinkButton>
      </div>
    ) : (
      <div className="flex flex-wrap gap-3">
        <LinkButton href="/login" variant="secondary">Log in</LinkButton>
        <LinkButton href="/signup">Create account</LinkButton>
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
