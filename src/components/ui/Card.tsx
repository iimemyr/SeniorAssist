import type { ComponentProps } from "react";

/** White card on the cream page: soft radius, gentle shadow, hairline ring. */
export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return <div className={`rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line ${className}`} {...props} />;
}
