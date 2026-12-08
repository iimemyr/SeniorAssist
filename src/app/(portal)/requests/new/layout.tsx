import type { Metadata } from "next";

export const metadata: Metadata = { title: "Ask for help" };

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
