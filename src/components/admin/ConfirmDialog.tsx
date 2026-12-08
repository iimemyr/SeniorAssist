"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui";

/**
 * In-page confirmation (replaces window.confirm). Uses the native <dialog>,
 * so focus stays inside it and Escape cancels.
 */
export function ConfirmDialog({ open, title, children, confirmLabel, danger = false, busy = false, onConfirm, onCancel }: {
  open: boolean;
  title: string;
  children: ReactNode;
  confirmLabel: string;
  danger?: boolean;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog ref={ref} onCancel={(event) => { event.preventDefault(); onCancel(); }} aria-labelledby="confirm-title"
      className="m-auto w-[min(32rem,calc(100%-2rem))] rounded-3xl bg-surface p-0 text-ink shadow-lg backdrop:bg-ink/50">
      <div className="p-7">
        <div className="flex items-start gap-4">
          {danger && (
            <span aria-hidden className="flex size-12 shrink-0 items-center justify-center rounded-full bg-status-declined-bg text-status-declined">
              <TriangleAlert className="size-6" />
            </span>
          )}
          <div>
            <h2 id="confirm-title" className="font-display text-2xl font-semibold">{title}</h2>
            <div className="mt-2 text-lg text-ink-muted">{children}</div>
          </div>
        </div>
        <div className="mt-7 flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onCancel} autoFocus>Cancel</Button>
          <Button variant={danger ? "danger" : "primary"} onClick={onConfirm} disabled={busy}>{busy ? "Working…" : confirmLabel}</Button>
        </div>
      </div>
    </dialog>
  );
}
