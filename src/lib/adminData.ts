"use client";

import { supabase } from "@/lib/supabase";
import { requestColumns, useLoad } from "@/lib/portalData";
import type { Announcement, AssistanceRequest, Role } from "@/lib/models";

export type Profile = { id: string; full_name: string | null; email: string | null; role: Role };

/** Every request (admins can read all of them), newest first. */
export function useAdminRequests() {
  return useLoad<AssistanceRequest[]>([], async () => {
    const { data, error } = await supabase.from("assistance_requests").select(requestColumns).order("created_at", { ascending: false });
    return { data: (data ?? []) as AssistanceRequest[], error: Boolean(error) };
  }, "admin-requests");
}

export function useAdminRequest(id: string) {
  return useLoad<AssistanceRequest | null>(null, async () => {
    const { data, error } = await supabase.from("assistance_requests").select(requestColumns).eq("id", id).maybeSingle();
    return { data: (data ?? null) as AssistanceRequest | null, error: Boolean(error) };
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
