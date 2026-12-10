"use client";

import { ArrowRight, Search, ShieldCheck, UserPlus } from "lucide-react";
import { useSession } from "@/lib/useSession";
import { portalLinks } from "@/lib/site";
import { LinkButton } from "@/components/ui";

/**
 * The main buttons on the front page; they change with who is signed in.
 * Administrators only get a way into the admin area; the senior portal is not for them.
 */
export function AuthActions() {
  const { user, role } = useSession();

  if (user && role === "admin") {
    return (
      <LinkButton href="/admin" size="lg"
        icon={<ShieldCheck aria-hidden className="size-6" />}>
        Go to the admin area
      </LinkButton>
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
