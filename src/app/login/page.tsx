"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogIn, Mail } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { lookupRole } from "@/lib/useSession";
import { destinationFor, peekReturnPath } from "@/lib/returnPath";
import { useRedirectIfSignedIn } from "@/lib/useRedirectIfSignedIn";
import { emailProblem, friendlyAuthError } from "@/lib/authErrors";
import { AuthCard } from "@/components/AuthCard";
import { Alert, Button, ErrorSummary, PasswordField, TextField } from "@/components/ui";

type Errors = { email?: string; password?: string };

export default function LoginPage() {
  const router = useRouter();
  const { checking } = useRedirectIfSignedIn();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");
  const [unconfirmed, setUnconfirmed] = useState(false);
  const [resent, setResent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [backToRequest, setBackToRequest] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    queueMicrotask(() => setBackToRequest(Boolean(peekReturnPath()?.startsWith("/requests/new"))));
  }, []);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const found: Errors = {};
    const emailError = emailProblem(email);
    if (emailError) found.email = emailError;
    if (!password) found.password = "Please enter your password.";
    setErrors(found);
    setMessage("");
    setUnconfirmed(false);
    setResent(false);
    if (found.email || found.password) {
      setAttempt((count) => count + 1);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });

    if (error || !data.user) {
      setLoading(false);
      const friendly = friendlyAuthError(error);
      setMessage(friendly.message);
      setUnconfirmed(Boolean(friendly.unconfirmed));
      if (friendly.field) setErrors({ [friendly.field]: " " });
      return;
    }

    // Administrators go to the admin area; everyone else to where they were, or their dashboard.
    const role = await lookupRole(data.user.id);
    setLoading(false);
    router.push(destinationFor(role));
    router.refresh();
  }

  async function resendConfirmation() {
    const { error } = await supabase.auth.resend({ type: "signup", email: email.trim() });
    if (error) setMessage(friendlyAuthError(error).message);
    else setResent(true);
  }

  if (checking) return <AuthCard title="Log in" description="One moment…"><p className="text-lg text-ink-muted">Checking if you are already logged in…</p></AuthCard>;

  return (
    <AuthCard
      title="Welcome back"
      description={backToRequest ? "Log in, and we will take you back to your request." : "Log in to ask for help and follow your requests."}
      footer={<>Don&apos;t have an account?{" "}
        <Link href="/signup" className="inline-flex min-h-12 items-center font-semibold text-primary underline underline-offset-4">Create an account</Link></>}
    >
      <form onSubmit={handleLogin} noValidate className="space-y-6">
        <ErrorSummary attempt={attempt} problems={[
          { fieldId: "login-email", label: "Email address", message: errors.email ?? "" },
          { fieldId: "login-password", label: "Password", message: errors.password ?? "" },
        ]} />
        {message && (
          <Alert tone="error" title={message}
            action={unconfirmed && (resent
              ? <p className="font-semibold">We sent the email again. Please check your inbox and spam folder.</p>
              : <Button variant="secondary" onClick={() => void resendConfirmation()} icon={<Mail aria-hidden className="size-5" />}>Send the email again</Button>)} />
        )}
        <TextField id="login-email" label="Email address" type="email" required autoComplete="email" inputMode="email" value={email}
          error={errors.email?.trim() || undefined} aria-invalid={errors.email ? true : undefined}
          onChange={(event) => { setEmail(event.target.value); setErrors((current) => ({ ...current, email: undefined })); }}
          placeholder="name@example.com" />
        <div>
          <PasswordField id="login-password" label="Password" required autoComplete="current-password" value={password}
            error={errors.password?.trim() || undefined} aria-invalid={errors.password ? true : undefined}
            onChange={(event) => { setPassword(event.target.value); setErrors((current) => ({ ...current, password: undefined })); }} />
          <Link href="/forgot-password" className="mt-3 inline-flex min-h-12 items-center rounded-xl px-1 text-lg font-semibold text-primary underline underline-offset-4">
            Forgot your password?
          </Link>
        </div>
        <Button type="submit" size="lg" disabled={loading} className="w-full" icon={<LogIn aria-hidden className="size-6" />}>
          {loading ? "Logging in…" : "Log in"}
        </Button>
      </form>
    </AuthCard>
  );
}
