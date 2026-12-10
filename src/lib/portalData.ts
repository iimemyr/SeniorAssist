"use client";

import { useEffect, useRef, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/useSession";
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

/** True when Supabase refused a write or read because a column added by a later migration is not there yet. */
export function isMissingColumn(error: { code?: string; message?: string }, column: string) {
  return error.code === "42703" || error.code === "PGRST204" || Boolean(error.message?.includes(column));
}

/** True when a table added by a later migration is not there yet. */
function isMissingTable(error: { code?: string }) {
  return error.code === "42P01" || error.code === "PGRST205";
}

const savedKey = "seniorassist-bookmarks";

function readDeviceSaved(): string[] {
  try {
    const value = JSON.parse(localStorage.getItem(savedKey) || "[]");
    return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
  } catch {
    return [];
  }
}

function writeDeviceSaved(ids: string[]) {
  try {
    if (ids.length) localStorage.setItem(savedKey, JSON.stringify(ids));
    else localStorage.removeItem(savedKey);
  } catch {
    // Storage can be unavailable; the change still holds for this visit.
  }
}

/**
 * Services the person saved.
 * Logged in: kept in the saved_services table, so they follow the account to any device.
 * Services saved on this device before logging in are moved into the account the first time.
 * Logged out, or before migration 202612100006 is run: kept on this device (localStorage).
 */
export function useSavedServices() {
  const { user, loading } = useSession();
  const userId = user?.id;
  const [saved, setSaved] = useState<string[]>([]);
  const [inAccount, setInAccount] = useState(false);

  useEffect(() => {
    if (loading) return;
    let active = true;
    queueMicrotask(async () => {
      const onDevice = readDeviceSaved();
      if (!userId) {
        if (active) { setSaved(onDevice); setInAccount(false); }
        return;
      }
      const { data, error } = await supabase.from("saved_services").select("service_id").eq("user_id", userId);
      if (!active) return;
      if (error) {
        // No table yet (or offline): keep using this device's list.
        setSaved(onDevice);
        setInAccount(false);
        return;
      }
      const fromAccount = (data ?? []).map((row) => String(row.service_id));
      const toMove = onDevice.filter((id) => !fromAccount.includes(id));
      if (toMove.length) {
        const { error: moveError } = await supabase.from("saved_services")
          .upsert(toMove.map((service_id) => ({ user_id: userId, service_id })), { ignoreDuplicates: true });
        if (!active) return;
        // Moved: the account holds them now. Not moved (e.g. a removed service): keep them on the device.
        if (!moveError) writeDeviceSaved([]);
        setSaved(moveError ? fromAccount : [...fromAccount, ...toMove]);
      } else {
        writeDeviceSaved([]);
        setSaved(fromAccount);
      }
      setInAccount(true);
    });
    return () => {
      active = false;
    };
  }, [userId, loading]);

  function toggle(id: string) {
    const wasSaved = saved.includes(id);
    const next = wasSaved ? saved.filter((value) => value !== id) : [...saved, id];
    setSaved(next);
    if (!inAccount || !userId) {
      writeDeviceSaved(next);
      return;
    }
    queueMicrotask(async () => {
      const { error } = wasSaved
        ? await supabase.from("saved_services").delete().eq("user_id", userId).eq("service_id", id)
        : await supabase.from("saved_services").insert({ user_id: userId, service_id: id });
      if (!error) return;
      if (isMissingTable(error)) {
        // The table went away: fall back to this device and keep the change.
        setInAccount(false);
        writeDeviceSaved(next);
        return;
      }
      // Not saved: put the button back the way it was.
      setSaved((current) => (wasSaved ? [...current, id] : current.filter((value) => value !== id)));
    });
  }

  return { saved, isSaved: (id: string) => saved.includes(id), toggle, inAccount };
}
