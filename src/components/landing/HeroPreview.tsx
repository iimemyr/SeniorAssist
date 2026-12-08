import { Check, Lightbulb } from "lucide-react";
import { StatusBadge } from "@/components/ui";

const steps = ["Sent", "In review", "Approved", "Completed"];

/**
 * Decorative picture for the hero: an example of what following a request looks like.
 * Clearly labelled "Example" so nobody mistakes it for their own request.
 */
export function HeroPreview() {
  return (
    <div aria-hidden className="relative isolate mx-auto w-full max-w-md select-none">
      <div className="absolute -inset-6 -z-10 rotate-3 rounded-[3rem] bg-primary-tint" />
      <div className="absolute -bottom-10 -left-8 -z-10 size-32 rounded-full bg-accent-tint" />

      <div className="rounded-3xl bg-surface p-7 shadow-sm ring-1 ring-line">
        <p className="text-base font-semibold text-ink-muted">Example request</p>
        <div className="mt-2 flex flex-wrap items-center justify-between gap-3">
          <p className="font-display text-2xl font-semibold text-ink">Social pension</p>
          <StatusBadge status="in_review" />
        </div>
        <ol className="mt-7 space-y-4">
          {steps.map((step, index) => {
            const done = index < 1;
            const current = index === 1;
            return (
              <li key={step} className="flex items-center gap-4">
                <span className={`flex size-10 shrink-0 items-center justify-center rounded-full text-lg font-bold ${done ? "bg-primary text-white" : current ? "bg-accent text-ink" : "border-2 border-line-strong bg-surface text-ink-muted"}`}>
                  {done ? <Check className="size-5" /> : index + 1}
                </span>
                <span className={`text-lg ${current ? "font-bold text-ink" : done ? "font-semibold text-ink" : "text-ink-muted"}`}>{step}</span>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="relative -mt-6 ml-auto mr-[-0.5rem] w-64 rounded-2xl bg-accent-tint p-5 shadow-sm ring-1 ring-line sm:mr-[-2rem]">
        <p className="flex items-center gap-2 font-bold text-accent-strong"><Lightbulb className="size-5" />Good to know</p>
        <p className="mt-1 text-base text-ink">Bring your senior citizen ID when you visit the office.</p>
      </div>
    </div>
  );
}
