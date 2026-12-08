"use client";

import { useEffect, useState } from "react";
import { Contrast } from "lucide-react";
import { applyHighContrast, readHighContrast } from "@/lib/textSize";
import { TextSizeControl } from "./TextSizeControl";

/** "High contrast: On / Off" — black text on pure white with strong borders. Remembered on this device. */
export function ContrastToggle() {
  const [on, setOn] = useState(false);

  useEffect(() => {
    // The <head> script already applied the saved setting; reflect it in the button.
    queueMicrotask(() => setOn(readHighContrast()));
  }, []);

  function toggle() {
    applyHighContrast(!on);
    setOn(!on);
  }

  return (
    <button type="button" role="switch" aria-checked={on} onClick={toggle}
      className={`inline-flex min-h-12 items-center gap-2 rounded-xl border-2 px-3 text-base font-bold ${on ? "border-accent bg-ink text-white" : "border-line-strong bg-surface text-ink hover:bg-primary-tint"}`}>
      <Contrast aria-hidden className="size-5" />
      High contrast<span aria-hidden className={`rounded-md px-1.5 text-sm ${on ? "bg-accent text-ink" : "bg-surface-tint text-ink-muted"}`}>{on ? "On" : "Off"}</span>
    </button>
  );
}

/** Text size and contrast together, for the strip under each page header. */
export function DisplayControls() {
  return (
    <div className="flex flex-wrap items-center justify-end gap-x-5 gap-y-2">
      <TextSizeControl />
      <ContrastToggle />
    </div>
  );
}
