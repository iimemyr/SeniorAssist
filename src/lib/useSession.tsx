"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { User } from "@supabase/supabase-js";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { clearReturnPath } from "@/lib/returnPath";
import type { Role } from "@/lib/models";

export type Session = {
  user: User | null;
  /** null while loading or when signed out. */
  role: Role | null;
  /** True until the first user and role lookup has finished. */
  loading: boolean;
  signOut: () => Promise<void>;
};

/** Reads an account's role from the profiles table; anything but "admin" counts as a normal user. */
export async function lookupRole(userId: string): Promise<Role> {
  const { data, error } = await supabase.from("profiles").select("role").eq("id", userId).single();
  return !error && data?.role === "admin" ? "admin" : "user";
}

const SessionContext = createContext<Session | null>(null);

/**
 * Looks up the signed-in user and their role once for the whole app (placed in the root layout),
 * so every page and component agrees and nothing asks Supabase twice.
 * The role only changes what the screen shows; Supabase row-level security
 * still decides what data each account can read or change.
 */
export function SessionProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;

    async function load(nextUser: User | null) {
      const nextRole = nextUser ? await lookupRole(nextUser.id) : null;
      if (!active) return;
      setUser(nextUser);
      setRole(nextRole);
      setLoading(false);
    }

    void supabase.auth.getUser().then(({ data }) => load(data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      // Token refreshes keep the same user; only reload on sign-in, sign-out or user changes.
      if (event === "TOKEN_REFRESHED" || event === "INITIAL_SESSION") return;
      void load(session?.user ?? null);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const value: Session = {
    user,
    role,
    loading,
    // Logging out always ends on the front page, from any page, for seniors and staff alike,
    // and forgets any "come back to this page after login" trip.
    signOut: async () => {
      clearReturnPath();
      await supabase.auth.signOut();
      router.replace("/");
      router.refresh();
    },
  };

  return <SessionContext.Provider value={value}>{children}</SessionContext.Provider>;
}

/** Where each kind of account starts after logging in. */
export function homeFor(role: Role) {
  return role === "admin" ? "/admin" : "/dashboard";
}

/** The signed-in user and their role, from the nearest SessionProvider. */
export function useSession(): Session {
  const session = useContext(SessionContext);
  if (!session) throw new Error("useSession must be used inside <SessionProvider> (see src/app/layout.tsx).");
  return session;
}
