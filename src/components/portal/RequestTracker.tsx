import { Check, X } from "lucide-react";
import type { RequestStatus } from "@/lib/models";
import { trackerSteps, type TrackerStep } from "@/lib/requestStatus";

const stateWord: Record<TrackerStep["state"], string> = {
  done: "done",
  current: "now",
  todo: "not yet",
  declined: "",
};

/** Full progress list for the request page: large numbered circles, one step per line. */
export function RequestTracker({ status }: { status: RequestStatus }) {
  const steps = trackerSteps(status);
  return (
    <ol className="space-y-0">
      {steps.map((step, index) => {
        const last = index === steps.length - 1;
        const circle =
          step.state === "done" ? "bg-primary text-white" :
          step.state === "current" ? "bg-accent text-ink ring-4 ring-accent-tint" :
          step.state === "declined" ? "bg-status-declined text-white" :
          "border-2 border-line-strong bg-surface text-ink-muted";
        return (
          <li key={step.label} aria-current={step.state === "current" ? "step" : undefined} className="relative flex gap-4 pb-6 last:pb-0">
            {!last && <span aria-hidden className={`absolute left-[1.375rem] top-12 h-[calc(100%-3rem)] w-1 rounded-full ${step.state === "done" ? "bg-primary" : "bg-line"}`} />}
            <span className={`relative flex size-12 shrink-0 items-center justify-center rounded-full text-xl font-bold ${circle}`}>
              {step.state === "done" ? <Check aria-hidden className="size-6" /> : step.state === "declined" ? <X aria-hidden className="size-6" /> : index + 1}
            </span>
            <span className="pt-2.5">
              <span className={`block text-xl ${step.state === "todo" ? "text-ink-muted" : "font-bold text-ink"}`}>{step.label}</span>
              {stateWord[step.state] && <span className="sr-only"> ({stateWord[step.state]})</span>}
            </span>
          </li>
        );
      })}
    </ol>
  );
}

/** Small bar for request cards: one segment per step, filled as the request moves along. */
export function RequestProgressBar({ status }: { status: RequestStatus }) {
  const steps = trackerSteps(status);
  const position = steps.findIndex((step) => step.state === "current" || step.state === "declined");
  const stepNumber = position === -1 ? steps.length : position + 1;
  return (
    <div>
      <p className="text-base text-ink-muted">
        Step {stepNumber} of {steps.length}: <span className="font-semibold text-ink">{steps[stepNumber - 1].label}</span>
      </p>
      <div aria-hidden className="mt-2 flex gap-1.5">
        {steps.map((step) => (
          <span key={step.label} className={`h-2.5 flex-1 rounded-full ${
            step.state === "done" ? "bg-primary" :
            step.state === "current" ? "bg-accent" :
            step.state === "declined" ? "bg-status-declined" : "bg-line"}`} />
        ))}
      </div>
    </div>
  );
}
