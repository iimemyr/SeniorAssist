import type { Metadata } from "next";

// Pages inside this section keep the "| SeniorAssist" ending too.
export const metadata: Metadata = { title: { default: "Requests", template: "%s · Admin | SeniorAssist" } };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
