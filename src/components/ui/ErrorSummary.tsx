"use client";

import { useEffect } from "react";
import { CircleAlert } from "lucide-react";

export type FieldProblem = { fieldId: string; label: string; message: string };

/**
 * One short line at the top of a form after a press of the main button finds problems:
 * "Please fix the 3 boxes marked in red." Each box already says what is wrong right under it,
 * so the line does not repeat those messages. The line is read aloud, and the cursor moves
 * into the first box that needs fixing. The count goes down as boxes are fixed.
 * `attempt` changes on every press, so a second press with the same problems moves the cursor again.
 */
export function ErrorSummary({ problems, attempt }: { problems: FieldProblem[]; attempt: number }) {
  const shown = problems.filter((problem) => problem.message.trim());
  const first = shown[0]?.fieldId;

  useEffect(() => {
    if (attempt > 0 && first) document.getElementById(first)?.focus();
    // Only on a new press, not every time a box changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);

  if (shown.length === 0) return null;
  return (
    <p role="alert" className="flex items-center gap-3 rounded-2xl bg-status-declined-bg px-5 py-4 text-lg font-bold text-status-declined">
      <CircleAlert aria-hidden className="size-6 shrink-0" />
      {shown.length === 1 ? "Please fix the box marked in red." : `Please fix the ${shown.length} boxes marked in red.`}
    </p>
  );
}
