export const textSizes = ["normal", "large", "larger"] as const;
export type TextSize = (typeof textSizes)[number];

export const textSizeStorageKey = "seniorassist-text-size";

export const contrastStorageKey = "seniorassist-contrast";

/** Runs in <head> before paint: copies the saved text size and contrast onto <html>. */
export const textSizeScript = `(function(){try{var d=document.documentElement,s=localStorage.getItem("${textSizeStorageKey}");if(s==="large"||s==="larger")d.setAttribute("data-text-size",s);if(localStorage.getItem("${contrastStorageKey}")==="high")d.setAttribute("data-contrast","high")}catch(e){}})()`;

export function readHighContrast() {
  return typeof document !== "undefined" && document.documentElement.getAttribute("data-contrast") === "high";
}

export function applyHighContrast(on: boolean) {
  const root = document.documentElement;
  if (on) root.setAttribute("data-contrast", "high");
  else root.removeAttribute("data-contrast");
  try {
    localStorage.setItem(contrastStorageKey, on ? "high" : "normal");
  } catch {
    // Storage can be unavailable; the setting still applies for this visit.
  }
}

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

const settingsReturnKey = "seniorassist-settings-return";

/** Remembers the page someone was on when they opened Settings, so "Done" can take them back. */
export function rememberSettingsReturn(path: string) {
  try {
    sessionStorage.setItem(settingsReturnKey, path);
  } catch {
    // Without storage, "Done" goes to the front page instead.
  }
}

/** The page to go back to from Settings: only a path on this site, never another website. */
export function settingsReturnPath() {
  try {
    const path = sessionStorage.getItem(settingsReturnKey) || "";
    return path.startsWith("/") && !path.startsWith("//") && !path.startsWith("/settings") ? path : "/";
  } catch {
    return "/";
  }
}
