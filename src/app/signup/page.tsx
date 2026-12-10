"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { MailCheck, Mail, UserPlus } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { destinationFor, peekReturnPath } from "@/lib/returnPath";
import { useRedirectIfSignedIn } from "@/lib/useRedirectIfSignedIn";
import { emailProblem, friendlyAuthError, newPasswordProblem } from "@/lib/authErrors";
import { AuthCard } from "@/components/AuthCard";
import { Alert, Button, ErrorSummary, LinkButton, PasswordField, TextField } from "@/components/ui";

type Errors = { fullName?: string; email?: string; password?: string };

export default function SignupPage() {
  const router = useRouter();
  const { checking } = useRedirectIfSignedIn();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [message, setMessage] = useState("");
  const [sentTo, setSentTo] = useState("");
  const [resent, setResent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [backToRequest, setBackToRequest] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    queueMicrotask(() => setBackToRequest(Boolean(peekReturnPath()?.startsWith("/requests/new"))));
  }, []);

  async function handleSignup(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const found: Errors = {};
    if (!fullName.trim()) found.fullName = "Please enter your full name.";
    const emailError = emailProblem(email);
    if (emailError) found.email = emailError;
    const passwordError = newPasswordProblem(password);
    if (passwordError) found.password = passwordError;
    setErrors(found);
    setMessage("");
    if (found.fullName || found.email || found.password) {
      setAttempt((count) => count + 1);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { full_name: fullName.trim() } },
    });
    setLoading(false);

    if (error) {
      const friendly = friendlyAuthError(error);
      if (friendly.field) setErrors({ [friendly.field]: friendly.message });
      else setMessage(friendly.message);
      return;
    }

    if (data.session) {
      // New accounts are always normal users.
      router.push(destinationFor("user"));
      router.refresh();
    } else {
      setSentTo(email.trim());
    }
  }

  async function resend() {
    const { error } = await supabase.auth.resend({ type: "signup", email: sentTo });
    if (error) setMessage(friendlyAuthError(error).message);
    else setResent(true);
  }

  if (sentTo) {
    return (
      <AuthCard title="Check your email" description="One more step before you can log in.">
        <div className="flex flex-col items-start gap-5">
          <span aria-hidden className="flex size-16 items-center justify-center rounded-full bg-status-approved-bg text-status-approved">
            <MailCheck className="size-8" />
          </span>
          <p className="text-xl">Your account was created. We sent an email to <strong className="break-all">{sentTo}</strong>.</p>
          <ol className="list-decimal space-y-2 pl-6 text-lg">
            <li>Open your email.</li>
            <li>Find the message from SeniorAssist. If it is not there, look in the Spam folder.</li>
            <li>Press the link inside the email.</li>
            <li>{backToRequest ? "Log in, and we will take you back to your request." : "Come back here and log in."}</li>
          </ol>
          {message && <Alert tone="error" className="w-full">{message}</Alert>}
          {resent
            ? <Alert tone="success" className="w-full">We sent the email again.</Alert>
            : <Button variant="secondary" onClick={() => void resend()} icon={<Mail aria-hidden className="size-5" />}>Send the email again</Button>}
          <LinkButton href="/login" size="lg" className="w-full">Go to log in</LinkButton>
        </div>
      </AuthCard>
    );
  }

  if (checking) return <AuthCard title="Create an account" description="One moment…"><p className="text-lg text-ink-muted">Checking if you are already logged in…</p></AuthCard>;

  return (
    <AuthCard
      title="Create an account"
      description="A free account lets you ask for help and follow your requests."
      footer={<>Already have an account?{" "}
        <Link href="/login" className="inline-flex min-h-12 items-center font-semibold text-primary underline underline-offset-4">Log in</Link></>}
    >
      <form onSubmit={handleSignup} noValidate className="space-y-6">
        <ErrorSummary attempt={attempt} problems={[
          { fieldId: "signup-name", label: "Full name", message: errors.fullName ?? "" },
          { fieldId: "signup-email", label: "Email address", message: errors.email ?? "" },
          { fieldId: "signup-password", label: "Password", message: errors.password ?? "" },
        ]} />
        {message && <Alert tone="error">{message}</Alert>}
        <TextField id="signup-name" label="Full name" required autoComplete="name" value={fullName} error={errors.fullName}
          onChange={(event) => { setFullName(event.target.value); setErrors((current) => ({ ...current, fullName: undefined })); }} />
        <TextField id="signup-email" label="Email address" type="email" inputMode="email" required autoComplete="email" value={email} error={errors.email}
          onChange={(event) => { setEmail(event.target.value); setErrors((current) => ({ ...current, email: undefined })); }}
          placeholder="name@example.com" />
        {errors.email?.startsWith("There is already an account") && (
          <p className="-mt-3 text-lg"><Link href="/login" className="font-semibold text-primary underline underline-offset-4">Log in to that account</Link></p>
        )}
        <PasswordField id="signup-password" label="Password" hint="At least 6 letters or numbers. Write it down somewhere safe." required minLength={6}
          autoComplete="new-password" value={password} error={errors.password}
          onChange={(event) => { setPassword(event.target.value); setErrors((current) => ({ ...current, password: undefined })); }} />
        <Button type="submit" size="lg" disabled={loading} className="w-full" icon={<UserPlus aria-hidden className="size-6" />}>
          {loading ? "Creating your account…" : "Create account"}
        </Button>
      </form>
    </AuthCard>
  );
}
