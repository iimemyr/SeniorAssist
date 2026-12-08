/** "Monday, 8 December 2026" in the reader's own language settings. */
export function formatLongDate(value: string | Date) {
  return new Date(value).toLocaleDateString(undefined, { weekday: "long", year: "numeric", month: "long", day: "numeric" });
}

/** "Monday, 8 December 2026 at 3:45 PM" */
export function formatLongDateTime(value: string | Date) {
  const date = new Date(value);
  return `${formatLongDate(date)} at ${date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`;
}

/** "8 Dec 2026, 3:45 PM" — compact, for admin tables. */
export function formatShortDateTime(value: string | Date) {
  const date = new Date(value);
  return `${date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" })}, ${date.toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" })}`;
}

/** A short, readable reference such as "SA-4F2C1A" in place of a database UUID. */
export function shortReference(id: string | number) {
  const text = String(id).replace(/[^a-zA-Z0-9]/g, "");
  return `SA-${text.slice(-6).toUpperCase().padStart(6, "0")}`;
}
