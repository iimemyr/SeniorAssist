"use client";

import { useEffect, useState } from "react";
import { Check } from "lucide-react";
import { applyTextSize, readTextSize, type TextSize } from "@/lib/textSize";

export const textSizeOptions: { size: TextSize; label: string; word: string; className: string }[] = [
  { size: "normal", label: "A", word: "Normal", className: "text-base" },
  { size: "large", label: "A+", word: "Large", className: "text-lg" },
  { size: "larger", label: "A++", word: "Extra large", className: "text-xl" },
];

/** Three large choices for the text size, remembered on this device. The current one is filled and ticked. */
export function TextSizeControl({ showLabel = true, onChange }: { showLabel?: boolean; onChange?: (size: TextSize) => void } = {}) {
  const [current, setCurrent] = useState<TextSize>("normal");

  useEffect(() => {
    // The <head> script already applied the saved size; reflect it in the buttons.
    queueMicrotask(() => setCurrent(readTextSize()));
  }, []);

  function choose(size: TextSize) {
    applyTextSize(size);
    setCurrent(size);
    onChange?.(size);
  }

  return (
    <div role="group" aria-label="Text size">
      {showLabel && <p aria-hidden className="mb-2 text-base font-semibold">Text size</p>}
      <div className="grid grid-cols-3 gap-2">
        {textSizeOptions.map((option) => {
          const active = current === option.size;
          return (
            <button key={option.size} type="button" aria-pressed={active} onClick={() => choose(option.size)}
              className={`relative flex min-h-16 flex-col items-center justify-center rounded-xl border-2 px-1 leading-tight ${active ? "border-primary bg-primary text-white" : "border-line-strong bg-surface text-ink hover:bg-primary-tint"}`}>
              {active && <Check aria-hidden className="absolute right-1.5 top-1.5 size-4" />}
              <span className={`font-bold ${option.className}`}>{option.label}</span>
              <span className="text-sm">{option.word}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
