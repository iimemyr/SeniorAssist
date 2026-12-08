"use client";

import { useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import type { Role } from "@/lib/models";

export type Session = {
  user: User | null;
  /** null while loading or when signed out. */
  role: Role | null;
  /** True until the first user and role lookup has finished. */
  loading: boolean;
  signOut: () => Promise<void>;
};

async function lookupRole(userId: string): Promise<Role> {
  const { data, error } = await supabase.from("profiles").select("role").eq("id", userId).single();
  return !error && data?.role === "admin" ? "admin" : "user";
}

/**
 * The signed-in user and their role. Used by every page so they all agree.
 * The role only changes what the screen shows; Supabase row-level security
 * still decides what data each account can read or change.
 */
export function useSession(): Session {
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

  return {
    user,
    role,
    loading,
    signOut: async () => {
      await supabase.auth.signOut();
    },
  };
}
