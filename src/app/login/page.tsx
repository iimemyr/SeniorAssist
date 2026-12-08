"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { homeFor, lookupRole } from "@/lib/useSession";
import { AuthCard } from "@/components/AuthCard";
import { Alert, Button, PasswordField, TextField } from "@/components/ui";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error || !data.user) {
      setLoading(false);
      setError(error?.message ?? "We could not log you in. Please try again.");
      return;
    }

    // Administrators go straight to the admin area; everyone else to their dashboard.
    const role = await lookupRole(data.user.id);
    setLoading(false);
    router.push(homeFor(role));
    router.refresh();
  }

  return (
    <AuthCard
      title="Welcome back"
      description="Log in to ask for help and follow your requests."
      footer={<>Don&apos;t have an account?{" "}
        <Link href="/signup" className="font-semibold text-primary underline underline-offset-4">Create an account</Link></>}
    >
      <form onSubmit={handleLogin} className="space-y-6">
        <TextField label="Email address" type="email" required autoComplete="email" value={email}
          onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" />
        <PasswordField label="Password" required autoComplete="current-password" value={password}
          onChange={(event) => setPassword(event.target.value)} />
        {error && <Alert tone="error">{error}</Alert>}
        <Button type="submit" size="lg" disabled={loading} className="w-full">
          {loading ? "Logging in…" : "Log in"}
        </Button>
      </form>
    </AuthCard>
  );
}
