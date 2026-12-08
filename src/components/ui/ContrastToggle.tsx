"use client";

import { useEffect, useState } from "react";
import { Contrast } from "lucide-react";
import { applyHighContrast, readHighContrast } from "@/lib/textSize";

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
    <button type="button" role="switch" aria-checked={on} aria-label="High contrast" onClick={toggle}
      className={`flex min-h-14 w-full items-center gap-3 rounded-xl border-2 px-4 text-lg font-semibold text-ink ${on ? "border-primary bg-primary-tint" : "border-line-strong bg-surface hover:bg-primary-tint"}`}>
      <Contrast aria-hidden className="size-6" />
      <span className="flex-1 text-left">High contrast</span>
      <span aria-hidden className={`rounded-md px-2 text-base font-bold ${on ? "bg-primary text-white" : "bg-surface-tint text-ink"}`}>{on ? "On" : "Off"}</span>
    </button>
  );
}
