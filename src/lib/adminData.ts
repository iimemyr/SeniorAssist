"use client";

import { supabase } from "@/lib/supabase";
import { requestColumns, useLoad } from "@/lib/portalData";
import type { Announcement, AssistanceRequest, Role } from "@/lib/models";

export type Profile = { id: string; full_name: string | null; email: string | null; role: Role };
export type AdminRequestDetail = AssistanceRequest & { requester_email?: string | null };

/** Every request (admins can read all of them), newest first. */
export function useAdminRequests() {
  return useLoad<AssistanceRequest[]>([], async () => {
    const { data, error } = await supabase.from("assistance_requests").select(requestColumns).order("created_at", { ascending: false });
    return { data: (data ?? []) as AssistanceRequest[], error: Boolean(error) };
  }, "admin-requests");
}

export function useAdminRequest(id: string) {
  return useLoad<AdminRequestDetail | null>(null, async () => {
    const { data, error } = await supabase.from("assistance_requests").select(requestColumns).eq("id", id).maybeSingle();
    if (error || !data) return { data: null, error: Boolean(error) };
    const request = data as AdminRequestDetail;
    if (request.user_id) {
      const { data: profile } = await supabase.from("profiles").select("email").eq("id", request.user_id).maybeSingle();
      request.requester_email = profile?.email ?? null;
    }
    return { data: request, error: false };
  }, `admin-request:${id}`);
}

/** All announcements, drafts included, newest first. */
export function useAdminAnnouncements() {
  return useLoad<Announcement[]>([], async () => {
    const { data, error } = await supabase.from("announcements").select("id,title,body,published,created_at").order("created_at", { ascending: false });
    return { data: (data ?? []) as Announcement[], error: Boolean(error) };
  }, "admin-announcements");
}

export function useAdminAnnouncement(id: string) {
  return useLoad<Announcement | null>(null, async () => {
    if (id === "new") return { data: null, error: false };
    const { data, error } = await supabase.from("announcements").select("id,title,body,published,created_at").eq("id", id).maybeSingle();
    return { data: (data ?? null) as Announcement | null, error: Boolean(error) };
  }, `admin-announcement:${id}`);
}

export function useProfiles() {
  return useLoad<Profile[]>([], async () => {
    const { data, error } = await supabase.from("profiles").select("id,full_name,email,role").order("email");
    return { data: (data ?? []) as Profile[], error: Boolean(error) };
  }, "admin-profiles");
}

/** Number of requests still waiting for review (shown in the sidebar). */
export async function countPendingRequests() {
  const { count } = await supabase.from("assistance_requests").select("id", { count: "exact", head: true }).eq("status", "pending");
  return count ?? 0;
}

export type Activity = {
  id: number;
  created_at: string;
  actor_name: string;
  action: string;
  item_type: "request" | "service" | "announcement" | "user";
  item_id: string;
  item_label: string;
  detail: string;
};

/**
 * Recent management activity (newest first), recorded by the database (migration 202612100004).
 * `missing` is true when that migration has not been run yet, so the page can say so instead of an error.
 */
export function useActivity(limit = 8) {
  return useLoad<{ items: Activity[]; missing: boolean }>({ items: [], missing: false }, async () => {
    const { data, error } = await supabase.from("activity_log")
      .select("id,created_at,actor_name,action,item_type,item_id,item_label,detail")
      .order("created_at", { ascending: false }).limit(limit);
    if (error && (error.code === "42P01" || error.code === "PGRST205")) return { data: { items: [], missing: true }, error: false };
    return { data: { items: (data ?? []) as Activity[], missing: false }, error: Boolean(error) };
  }, `admin-activity:${limit}`);
}
