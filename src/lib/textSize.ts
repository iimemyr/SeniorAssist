export const textSizes = ["normal", "large", "larger"] as const;
export type TextSize = (typeof textSizes)[number];

export const textSizeStorageKey = "seniorassist-text-size";

/** Runs in <head> before paint: copies the saved size onto <html data-text-size>. */
export const textSizeScript = `(function(){try{var s=localStorage.getItem("${textSizeStorageKey}");if(s==="large"||s==="larger")document.documentElement.setAttribute("data-text-size",s)}catch(e){}})()`;

export function readTextSize(): TextSize {
  if (typeof document === "undefined") return "normal";
  const value = document.documentElement.getAttribute("data-text-size");
  return value === "large" || value === "larger" ? value : "normal";
}

export function applyTextSize(size: TextSize) {
  const root = document.documentElement;
  if (size === "normal") root.removeAttribute("data-text-size");
  else root.setAttribute("data-text-size", size);
  try {
    localStorage.setItem(textSizeStorageKey, size);
  } catch {
    // Storage can be unavailable (private mode); the size still applies for this visit.
  }
}
