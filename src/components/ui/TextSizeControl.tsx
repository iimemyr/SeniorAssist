"use client";

import { useEffect, useState } from "react";
import { applyTextSize, readTextSize, type TextSize } from "@/lib/textSize";

const options: { size: TextSize; label: string; name: string; className: string }[] = [
  { size: "normal", label: "A", name: "Normal text", className: "text-base" },
  { size: "large", label: "A+", name: "Large text", className: "text-lg" },
  { size: "larger", label: "A++", name: "Larger text", className: "text-xl" },
];

/** "Text size: A  A+  A++" — remembered on this device. */
export function TextSizeControl({ onDark = false }: { onDark?: boolean }) {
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
    <div role="group" aria-label="Text size" className="flex items-center gap-2">
      <span className={`text-base font-semibold ${onDark ? "text-white" : "text-ink"}`}>Text size</span>
      {options.map((option) => {
        const active = current === option.size;
        const tone = active
          ? onDark
            ? "bg-accent text-ink border-accent"
            : "bg-primary text-white border-primary"
          : onDark
            ? "bg-transparent text-white border-white/70 hover:bg-white/10"
            : "bg-surface text-ink border-line-strong hover:bg-primary-tint";
        return (
          <button
            key={option.size}
            type="button"
            aria-label={`${option.label}: ${option.name}`}
            aria-pressed={active}
            onClick={() => choose(option.size)}
            className={`inline-flex min-h-12 min-w-12 items-center justify-center rounded-xl border-2 px-2 font-bold transition-colors ${option.className} ${tone}`}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
