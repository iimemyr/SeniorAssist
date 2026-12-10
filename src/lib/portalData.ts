"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Announcement, AssistanceRequest, Service } from "@/lib/models";

/**
 * All columns ("*"), so fields added by newer migrations ("eligibility" on services,
 * "staff_reply" / "replied_at" on assistance_requests) are read where they exist,
 * and pages keep working on databases where those migrations have not been run yet.
 */
export const serviceColumns = "*";
export const requestColumns = "*";

export type Loadable<T> = {
  data: T;
  loading: boolean;
  error: boolean;
  reload: () => void;
  /** True while "Check for updates" runs: the old data stays on screen instead of a loading placeholder. */
  refreshing: boolean;
  /** When the data was last fetched successfully (ms since 1970), for "Last checked 2:14 PM". */
  checkedAt: number | null;
};

/** Runs `fetcher` after the first render, again whenever `key` changes, and on reload(). */
export function useLoad<T>(initial: T, fetcher: () => Promise<{ data: T; error: boolean }>, key: string): Loadable<T> {
  const [state, setState] = useState({ data: initial, loading: true, error: false, refreshing: false, checkedAt: null as number | null });
  const [attempt, setAttempt] = useState(0);
  const fetcherRef = useRef(fetcher);
  const loadedKey = useRef<string | null>(null);

  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    let active = true;
    // Same data asked for again: keep showing it while checking. New data: show the loading state.
    const isRefresh = loadedKey.current === key;
    queueMicrotask(async () => {
      setState((previous) => (isRefresh ? { ...previous, refreshing: true } : { ...previous, loading: true }));
      const result = await fetcherRef.current();
      if (!active) return;
      loadedKey.current = key;
      setState((previous) => ({
        data: result.error && isRefresh ? previous.data : result.data,
        loading: false,
        refreshing: false,
        error: result.error,
        checkedAt: result.error ? previous.checkedAt : Date.now(),
      }));
    });
    return () => {
      active = false;
    };
  }, [key, attempt]);

  return { ...state, reload: () => setAttempt((value) => value + 1) };
}

/** All services, sorted by title. */
export function useServices() {
  return useLoad<Service[]>([], async () => {
    const { data, error } = await supabase.from("services").select(serviceColumns).order("title");
    return { data: (data ?? []) as Service[], error: Boolean(error) };
  }, "services");
}

/** One service by id; data is null when it does not exist. */
export function useService(id: string) {
  return useLoad<Service | null>(null, async () => {
    if (id === "new") return { data: null, error: false }; // the admin editor's "add a service" page
    const { data, error } = await supabase.from("services").select(serviceColumns).eq("id", id).maybeSingle();
    return { data: (data ?? null) as Service | null, error: Boolean(error) };
  }, `service:${id}`);
}

/** Published announcements, newest first. */
export function useAnnouncements(limit?: number) {
  return useLoad<Announcement[]>([], async () => {
    let query = supabase.from("announcements").select("id,title,body,published,created_at")
      .eq("published", true).order("created_at", { ascending: false });
    if (limit) query = query.limit(limit);
    const { data, error } = await query;
    return { data: (data ?? []) as Announcement[], error: Boolean(error) };
  }, `news:${limit ?? "all"}`);
}

/** The signed-in user's own requests, newest first. Empty when signed out. */
export function useMyRequests(userId: string | undefined) {
  return useLoad<AssistanceRequest[]>([], async () => {
    if (!userId) return { data: [], error: false };
    const { data, error } = await supabase.from("assistance_requests").select(requestColumns)
      .eq("user_id", userId).order("created_at", { ascending: false });
    return { data: (data ?? []) as AssistanceRequest[], error: Boolean(error) };
  }, `requests:${userId ?? "none"}`);
}

/** One of the signed-in user's requests. Row-level security returns nothing for other people's requests. */
export function useMyRequest(id: string, userId: string | undefined) {
  return useLoad<AssistanceRequest | null>(null, async () => {
    if (!userId) return { data: null, error: false };
    const { data, error } = await supabase.from("assistance_requests").select(requestColumns).eq("id", id).maybeSingle();
    // A mistyped or old link is "not found", not a connection problem (22P02: not a valid id).
    if (error?.code === "22P02") return { data: null, error: false };
    return { data: (data ?? null) as AssistanceRequest | null, error: Boolean(error) };
  }, `request:${id}:${userId ?? "none"}`);
}

const savedKey = "seniorassist-bookmarks";

/** Services the person saved on this device (kept in localStorage). */
export function useSavedServices() {
  const [saved, setSaved] = useState<string[]>([]);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        setSaved(JSON.parse(localStorage.getItem(savedKey) || "[]"));
      } catch {
        setSaved([]);
      }
    });
  }, []);

  function toggle(id: string) {
    setSaved((current) => {
      const next = current.includes(id) ? current.filter((value) => value !== id) : [...current, id];
      try {
        localStorage.setItem(savedKey, JSON.stringify(next));
      } catch {
        // Storage can be unavailable; the change still holds for this visit.
      }
      return next;
    });
  }

  return { saved, isSaved: (id: string) => saved.includes(id), toggle };
}
