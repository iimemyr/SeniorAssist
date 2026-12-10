import type { RequestStatus } from "@/lib/models";

export type TrackerStep = { label: string; state: "done" | "current" | "todo" | "declined" };

/**
 * The journey of a request as four steps: Sent → In review → Approved → Completed.
 * A declined request shows Sent and In review as done, then a "Declined" step.
 */
export function trackerSteps(status: RequestStatus): TrackerStep[] {
  if (status === "declined") {
    // Same four places as every other request, so it reads "Step 3 of 4", not "of 3".
    return [
      { label: "Sent", state: "done" },
      { label: "In review", state: "done" },
      { label: "Declined", state: "declined" },
      // The request is over: shown as a finished step, never as a grey "not yet" that suggests it may still happen.
      { label: "Closed", state: "done" },
    ];
  }
  const order: RequestStatus[] = ["pending", "in_review", "approved", "completed"];
  const reached = order.indexOf(status);
  return ["Sent", "In review", "Approved", "Completed"].map((label, index) => ({
    label,
    state: status === "completed" || index < reached ? "done" : index === reached ? "current" : "todo",
  }));
}

/** Plain-language "what happens next" for each status. */
export const nextStepText: Record<RequestStatus, string> = {
  pending: "Your request is waiting for the office to look at it. This page will show when they start.",
  in_review: "The office is looking at your request. If you gave a phone number, they may call you for more information.",
  approved: "Your request was approved. The office will contact you about what happens next.",
  completed: "This request is finished. If you need more help, you can send a new request.",
  declined: "The office could not approve this request. Please contact them to ask why, or to find another service that can help.",
};
