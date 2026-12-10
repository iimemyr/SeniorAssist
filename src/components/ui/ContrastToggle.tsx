"use client";

import { useEffect, useState } from "react";
import { Check, Contrast, Palette } from "lucide-react";
import { applyHighContrast, readHighContrast } from "@/lib/textSize";

const options = [
  { high: false, label: "Normal colors", Icon: Palette },
  { high: true, label: "High contrast", Icon: Contrast },
];

/**
 * Two big choices, "Normal colors" and "High contrast", built like the text size buttons,
 * so the current one is plain to see (filled, with a tick) instead of an On/Off switch.
 * Remembered on this device.
 */
export function ContrastToggle({ onChange }: { onChange?: (high: boolean) => void } = {}) {
  const [high, setHigh] = useState(false);

  useEffect(() => {
    // The <head> script already applied the saved setting; reflect it in the buttons.
    queueMicrotask(() => setHigh(readHighContrast()));
  }, []);

  function choose(next: boolean) {
    applyHighContrast(next);
    setHigh(next);
    onChange?.(next);
  }

  return (
    <div role="group" aria-label="Colors" className="grid grid-cols-2 gap-2">
      {options.map(({ high: value, label, Icon }) => {
        const active = high === value;
        return (
          <button key={label} type="button" aria-pressed={active} onClick={() => choose(value)}
            className={`relative flex min-h-16 flex-col items-center justify-center gap-1 rounded-xl border-2 px-2 py-2 text-center text-base font-semibold leading-tight ${active ? "border-primary bg-primary text-white" : "border-line-strong bg-surface text-ink hover:bg-primary-tint"}`}>
            {active && <Check aria-hidden className="absolute right-1.5 top-1.5 size-4" />}
            <Icon aria-hidden className="size-6" />
            {label}
          </button>
        );
      })}
    </div>
  );
}
