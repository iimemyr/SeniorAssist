import type { Metadata } from "next";
import { supabase } from "@/lib/supabase";

/** The browser tab shows the service's own name, e.g. "Health Services | SeniorAssist". */
export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const { data } = await supabase.from("services").select("title,description").eq("id", id).maybeSingle();
  return data ? { title: data.title, description: data.description } : { title: "Service" };
}

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
