"use client";

import { useEffect, useState } from "react";
import { applyTextSize, readTextSize, type TextSize } from "@/lib/textSize";

const options: { size: TextSize; label: string; word: string; className: string }[] = [
  { size: "normal", label: "A", word: "Normal", className: "text-base" },
  { size: "large", label: "A+", word: "Large", className: "text-lg" },
  { size: "larger", label: "A++", word: "Larger", className: "text-xl" },
];

/** Three large choices for the text size, remembered on this device. */
export function TextSizeControl() {
  const [current, setCurrent] = useState<TextSize>("normal");

  useEffect(() => {
    // The <head> script already applied the saved size; reflect it in the buttons.
    queueMicrotask(() => setCurrent(readTextSize()));
  }, []);

  function choose(size: TextSize) {
    applyTextSize(size);
    setCurrent(size);
  }

  return (
    <div role="group" aria-label="Text size">
      <p aria-hidden className="text-base font-semibold">Text size</p>
      <div className="mt-2 grid grid-cols-3 gap-2">
        {options.map((option) => {
          const active = current === option.size;
          return (
            <button key={option.size} type="button" aria-pressed={active} onClick={() => choose(option.size)}
              className={`flex min-h-16 flex-col items-center justify-center rounded-xl border-2 leading-tight ${active ? "border-primary bg-primary text-white" : "border-line-strong bg-surface text-ink hover:bg-primary-tint"}`}>
              <span className={`font-bold ${option.className}`}>{option.label}</span>
              <span className="text-sm">{option.word}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
