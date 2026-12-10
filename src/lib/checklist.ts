"use client";

import { useCallback, useEffect, useState } from "react";

/** Ticks on each service's "What to bring" list, kept on this device: { [serviceId]: ticked items }. */
const checklistKey = "seniorassist-checklists";

function readAll(): Record<string, string[]> {
  try {
    const value = JSON.parse(localStorage.getItem(checklistKey) || "{}");
    return value && typeof value === "object" ? value : {};
  } catch {
    return {};
  }
}

/** The items already ticked for one service, read once in the browser (empty on the server). */
export function readChecklist(serviceId: string): string[] {
  if (typeof window === "undefined") return [];
  const ticked = readAll()[serviceId];
  return Array.isArray(ticked) ? ticked : [];
}

/**
 * The ticks for one service's list. They are saved as they change, so they are still there
 * after a reload, after switching apps, and when the person comes back days later.
 */
export function useChecklist(serviceId: string) {
  const [ticked, setTicked] = useState<string[]>([]);

  useEffect(() => {
    queueMicrotask(() => setTicked(readChecklist(serviceId)));
  }, [serviceId]);

  const toggle = useCallback((item: string) => {
    setTicked((current) => {
      const next = current.includes(item) ? current.filter((value) => value !== item) : [...current, item];
      try {
        const all = readAll();
        if (next.length === 0) delete all[serviceId];
        else all[serviceId] = next;
        localStorage.setItem(checklistKey, JSON.stringify(all));
      } catch {
        // Storage can be unavailable (private mode); the ticks still work for this visit.
      }
      return next;
    });
  }, [serviceId]);

  return { ticked, toggle };
}

/** The list as plain text for a message: "☑ ready" / "☐ still to get". */
export function checklistText(title: string, items: string[], ticked: string[], office: string) {
  const lines = items.map((item) => `${ticked.includes(item) ? "☑" : "☐"} ${item}`);
  return [`What to bring for ${title}:`, ...lines, office ? `Where to ask: ${office}` : ""].filter(Boolean).join("\n");
}
