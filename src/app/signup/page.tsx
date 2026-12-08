"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { AuthCard } from "@/components/AuthCard";
import { Alert, Button, PasswordField, TextField } from "@/components/ui";

export default function SignupPage() {
  const router = useRouter();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    setLoading(false);

    if (error) {
      setError(error.message);
      return;
    }

    if (data.session) {
      router.push("/dashboard");
      router.refresh();
    } else {
      setSuccess("Your account was created. Please open the email we sent you and confirm it, then log in.");
    }
  }

  return (
    <AuthCard
      title="Create an account"
      description="A free account lets you ask for help and follow your requests."
      footer={<>Already have an account?{" "}
        <Link href="/login" className="font-semibold text-primary underline underline-offset-4">Log in</Link></>}
    >
      <form onSubmit={handleSignup} className="space-y-6">
        <TextField label="Full name" required autoComplete="name" value={fullName}
          onChange={(event) => setFullName(event.target.value)} />
        <TextField label="Email address" type="email" required autoComplete="email" value={email}
          onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" />
        <PasswordField label="Password" hint="At least 6 letters or numbers." required minLength={6} autoComplete="new-password"
          value={password} onChange={(event) => setPassword(event.target.value)} />
        {error && <Alert tone="error">{error}</Alert>}
        {success && <Alert tone="success">{success}</Alert>}
        <Button type="submit" size="lg" disabled={loading} className="w-full">
          {loading ? "Creating your account…" : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
