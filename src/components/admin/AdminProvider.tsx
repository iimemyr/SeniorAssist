"use client";

import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { CircleCheck, X } from "lucide-react";
import { countPendingRequests } from "@/lib/adminData";

type Toast = { id: number; message: string; actionLabel?: string; onAction?: () => void | Promise<void> };
type AdminContextValue = {
  pendingCount: number | null;
  refreshCounts: () => void;
  /** Short confirmation at the bottom of the screen, optionally with an Undo button. */
  notify: (message: string, action?: { label: string; onAction: () => void | Promise<void> }) => void;
};

const AdminContext = createContext<AdminContextValue | null>(null);

export function useAdmin() {
  const value = useContext(AdminContext);
  if (!value) throw new Error("useAdmin must be used inside the admin layout.");
  return value;
}

export function AdminProvider({ children }: { children: ReactNode }) {
  const [pendingCount, setPendingCount] = useState<number | null>(null);
  const [toast, setToast] = useState<Toast | null>(null);
  const [paused, setPaused] = useState(false);
  const nextId = useRef(0);

  const refreshCounts = useCallback(() => {
    void countPendingRequests().then(setPendingCount);
  }, []);

  useEffect(() => {
    queueMicrotask(refreshCounts);
  }, [refreshCounts]);

  const notify = useCallback<AdminContextValue["notify"]>((message, action) => {
    nextId.current += 1;
    setToast({ id: nextId.current, message, actionLabel: action?.label, onAction: action?.onAction });
  }, []);

  // Hide after 10 seconds, but never while the mouse or keyboard is on it.
  useEffect(() => {
    if (!toast || paused) return;
    const timer = window.setTimeout(() => setToast(null), 10000);
    return () => window.clearTimeout(timer);
  }, [toast, paused]);

  return (
    <AdminContext.Provider value={{ pendingCount, refreshCounts, notify }}>
      {children}
      <div aria-live="polite" className="pointer-events-none fixed inset-x-0 bottom-0 z-40 flex justify-center p-4 sm:justify-end">
        {toast && (
          <div key={toast.id} role="status" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
            onFocus={() => setPaused(true)} onBlur={() => setPaused(false)}
            className="pointer-events-auto flex max-w-lg items-center gap-4 rounded-2xl bg-chrome-strong px-5 py-4 text-white shadow-lg">
            <CircleCheck aria-hidden className="size-6 shrink-0 text-accent" />
            <p className="text-base font-semibold">{toast.message}</p>
            {toast.actionLabel && (
              <button type="button" onClick={async () => { const action = toast.onAction; setToast(null); setPaused(false); await action?.(); }}
                className="min-h-12 shrink-0 rounded-xl bg-accent px-4 font-bold text-ink hover:bg-accent-tint">
                {toast.actionLabel}
              </button>
            )}
            <button type="button" onClick={() => { setToast(null); setPaused(false); }} aria-label="Close message"
              className="flex size-12 shrink-0 items-center justify-center rounded-xl hover:bg-chrome">
              <X aria-hidden className="size-5" />
            </button>
          </div>
        )}
      </div>
    </AdminContext.Provider>
  );
}
