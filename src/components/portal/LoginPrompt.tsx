import { LogIn } from "lucide-react";
import { EmptyState, LinkButton } from "@/components/ui";

/** Shown on pages that need an account, instead of an error. */
export function LoginPrompt({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <EmptyState icon={<LogIn aria-hidden className="size-8" />} title={title}
      action={
        <div className="flex flex-wrap justify-center gap-3">
          <LinkButton href="/login" size="lg">Log in</LinkButton>
          <LinkButton href="/signup" size="lg" variant="secondary">Create a free account</LinkButton>
        </div>
      }>
      {children}
    </EmptyState>
  );
}
