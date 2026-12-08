"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CircleCheck, KeyRound } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { homeFor, useSession } from "@/lib/useSession";
import { friendlyAuthError, newPasswordProblem } from "@/lib/authErrors";
import { AuthCard } from "@/components/AuthCard";
import { Alert, Button, LinkButton, PasswordField } from "@/components/ui";

/**
 * Where the "reset your password" email link lands. Supabase signs the person in from the link,
 * then they choose a new password here.
 */
export default function ResetPasswordPage() {
  const router = useRouter();
  const { user, role, loading } = useSession();
  const [password, setPassword] = useState("");
  const [again, setAgain] = useState("");
  const [errors, setErrors] = useState<{ password?: string; again?: string }>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [done, setDone] = useState(false);

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const found: { password?: string; again?: string } = {};
    const problem = newPasswordProblem(password);
    if (problem) found.password = problem;
    else if (password !== again) found.again = "The two passwords are not the same. Please type it again.";
    setErrors(found);
    setMessage("");
    if (found.password || found.again) return;

    setSaving(true);
    const { error } = await supabase.auth.updateUser({ password });
    setSaving(false);
    if (error) {
      const friendly = friendlyAuthError(error);
      if (friendly.field === "password") setErrors({ password: friendly.message });
      else setMessage(friendly.message);
      return;
    }
    setDone(true);
  }

  if (loading) {
    return <AuthCard title="Choose a new password" description="One moment…"><p className="text-lg text-ink-muted">Opening your reset link…</p></AuthCard>;
  }

  if (!user) {
    return (
      <AuthCard title="This link has expired" description="Password links only work for a short time, and only once.">
        <p className="text-lg">Please ask for a new link. It only takes a moment.</p>
        <div className="mt-6 flex flex-col gap-3">
          <LinkButton href="/forgot-password" size="lg">Send me a new link</LinkButton>
          <LinkButton href="/login" size="lg" variant="secondary">Back to log in</LinkButton>
        </div>
      </AuthCard>
    );
  }

  if (done) {
    return (
      <AuthCard title="Your password was changed" description="Use your new password the next time you log in.">
        <div className="flex flex-col items-start gap-5">
          <CircleCheck aria-hidden className="size-16 text-status-approved" />
          <Button size="lg" className="w-full" onClick={() => router.push(homeFor(role ?? "user"))}>Continue</Button>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Choose a new password" description={`For the account ${user.email ?? ""}.`}>
      <form onSubmit={save} noValidate className="space-y-6">
        {message && <Alert tone="error">{message}</Alert>}
        <PasswordField label="New password" hint="At least 6 letters or numbers." required minLength={6} autoComplete="new-password"
          value={password} error={errors.password}
          onChange={(event) => { setPassword(event.target.value); setErrors({}); }} />
        <PasswordField label="Type the new password again" required autoComplete="new-password"
          value={again} error={errors.again}
          onChange={(event) => { setAgain(event.target.value); setErrors({}); }} />
        <Button type="submit" size="lg" disabled={saving} className="w-full" icon={<KeyRound aria-hidden className="size-6" />}>
          {saving ? "Saving…" : "Save new password"}
        </Button>
      </form>
    </AuthCard>
  );
}
