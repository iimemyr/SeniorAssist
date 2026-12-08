"use client";

import { useEffect, useId, useRef, useState } from "react";
import { PersonStanding } from "lucide-react";
import { ContrastToggle } from "./ContrastToggle";
import { TextSizeControl } from "./TextSizeControl";

/**
 * One "Accessibility" button (the familiar figure icon) that opens the reading settings:
 * text size and high contrast. They stay easy to find without filling the top of every page.
 */
export function DisplayMenu({ onDark = false, textSize = true, openUpward = false }: {
  /** Use on the green or navy bars. */
  onDark?: boolean;
  /** The admin area has a fixed text size, so it offers contrast only. */
  textSize?: boolean;
  openUpward?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const wrapper = useRef<HTMLDivElement>(null);
  const button = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const name = textSize ? "Accessibility: text size and contrast" : "Accessibility: contrast";

  // Close when the person taps or tabs elsewhere, or presses Escape.
  useEffect(() => {
    if (!open) return;
    const outside = (event: Event) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    document.addEventListener("pointerdown", outside);
    document.addEventListener("focusin", outside);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", outside);
      document.removeEventListener("focusin", outside);
      document.removeEventListener("keydown", escape);
    };
  }, [open]);

  return (
    <div ref={wrapper} className="relative">
      <button ref={button} type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={panelId}
        aria-label={name} title={name}
        className={`inline-flex min-h-12 min-w-[48px] items-center justify-center gap-2 rounded-full border-2 font-semibold sm:rounded-xl sm:px-3 ${onDark ? "border-white/70 text-white hover:bg-chrome-strong" : "border-line-strong bg-surface text-primary hover:bg-primary-tint"}`}>
        <PersonStanding aria-hidden className="size-7" />
        <span className="hidden text-lg sm:inline">Accessibility</span>
      </button>
      {open && (
        <div id={panelId} role="group" aria-label="Accessibility settings"
          className={`absolute z-40 w-[min(20rem,calc(100vw-2.25rem))] space-y-3 rounded-2xl bg-surface p-4 text-left text-ink shadow-lg ring-1 ring-line-strong ${openUpward ? "bottom-[calc(100%+0.5rem)] left-0" : "right-0 top-[calc(100%+0.5rem)]"}`}>
          <p className="font-display text-xl font-semibold">Make it easier to read</p>
          {textSize && <TextSizeControl />}
          <ContrastToggle />
          <button type="button" onClick={() => { setOpen(false); button.current?.focus(); }}
            className="min-h-12 w-full rounded-xl text-lg font-semibold text-primary underline underline-offset-4 hover:bg-primary-tint">
            Close
          </button>
        </div>
      )}
    </div>
  );
}
