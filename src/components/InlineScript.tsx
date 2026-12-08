"use client";

/**
 * An inline script that runs while the page loads, before first paint.
 * On the client it is rendered as text/plain so React does not warn about rendering a <script>;
 * suppressHydrationWarning accepts that small difference. Pattern from Next's
 * "Preventing flash before hydration" guide (node_modules/next/dist/docs/01-app/02-guides).
 */
export function InlineScript({ html }: { html: string }) {
  return (
    <script
      type={typeof window === "undefined" ? "text/javascript" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
