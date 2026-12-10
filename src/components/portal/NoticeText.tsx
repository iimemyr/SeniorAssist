import type { ReactNode } from "react";

/**
 * Web addresses and Philippine phone numbers in a notice, e.g. "https://…", "www.…",
 * "0917 123 4567", "(02) 8567-5646", "+63 917 123 4567".
 */
const pattern = /(https?:\/\/[^\s]+|www\.[^\s]+|\+63[\d\s-]{9,13}\d|\(0\d{1,2}\)\s?\d{3,4}[-\s]?\d{4}|\b0\d{3}[-\s]?\d{3}[-\s]?\d{4}\b)/g;

/** A sentence's closing punctuation is not part of the address: "visit www.x.ph." links "www.x.ph". */
function splitTrailing(value: string): [string, string] {
  const match = value.match(/[.,;:!?)]+$/);
  return match && !value.startsWith("(") ? [value.slice(0, -match[0].length), match[0]] : [value, ""];
}

const linkClass =
  // Inline links keep the line flow; the extra padding gives older fingers a taller target without moving the text.
  "-my-2 inline py-2 font-semibold text-primary underline underline-offset-4 [overflow-wrap:anywhere]";

/**
 * A notice's text as staff wrote it (line breaks kept), with long words wrapped so nothing
 * pushes the page sideways, and web addresses and phone numbers turned into links.
 */
export function NoticeText({ text, className = "" }: { text: string; className?: string }) {
  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    const start = match.index ?? 0;
    if (start > last) parts.push(text.slice(last, start));
    const [value, trailing] = splitTrailing(match[0]);
    const isWeb = /^(https?:\/\/|www\.)/.test(value);
    const href = isWeb ? (value.startsWith("www.") ? `https://${value}` : value) : `tel:${value.replace(/[^\d+]/g, "")}`;
    parts.push(
      <a key={start} href={href} className={linkClass} {...(isWeb ? { target: "_blank", rel: "noreferrer" } : {})}>
        {value}{isWeb && <span className="sr-only"> (opens in a new tab)</span>}
      </a>,
    );
    if (trailing) parts.push(trailing);
    last = start + match[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));

  return <p className={`whitespace-pre-wrap [overflow-wrap:anywhere] ${className}`}>{parts}</p>;
}
