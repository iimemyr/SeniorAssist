import type { Metadata } from "next";
import { AdminGate } from "@/components/admin/AdminGate";

/** Admin tab titles read "Requests · Admin | SeniorAssist", so staff can tell the areas apart. */
export const metadata: Metadata = {
  title: { default: "Overview · Admin", template: "%s · Admin | SeniorAssist" },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminGate>{children}</AdminGate>;
}
