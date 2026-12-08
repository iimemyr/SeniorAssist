"use client";

import { useState } from "react";
import Link from "next/link";
import { MailCheck, Send } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { emailProblem, friendlyAuthError } from "@/lib/authErrors";
import { AuthCard } from "@/components/AuthCard";
import { Alert, Button, LinkButton, TextField } from "@/components/ui";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);

  async function send(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (loading) return;
    const problem = emailProblem(email);
    setError(problem);
    setMessage("");
    if (problem) return;

    setLoading(true);
    const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (resetError) {
      setMessage(friendlyAuthError(resetError).message);
      return;
    }
    setSent(true);
  }

  if (sent) {
    return (
      <AuthCard title="Check your email" description="We sent you a link to choose a new password.">
        <div className="flex flex-col items-start gap-5">
          <span aria-hidden className="flex size-16 items-center justify-center rounded-full bg-status-approved-bg text-status-approved">
            <MailCheck className="size-8" />
          </span>
          <p className="text-xl">If there is an account for <strong className="break-all">{email.trim()}</strong>, an email is on its way.</p>
          <ol className="list-decimal space-y-2 pl-6 text-lg">
            <li>Open your email. If you cannot find the message, look in the Spam folder.</li>
            <li>Press the link inside. It opens SeniorAssist.</li>
            <li>Type your new password and save it.</li>
          </ol>
          <LinkButton href="/login" size="lg" variant="secondary" className="w-full">Back to log in</LinkButton>
        </div>
      </AuthCard>
    );
  }

  return (
    <AuthCard
      title="Forgot your password?"
      description="Type the email address you use for SeniorAssist. We will send you a link to choose a new password."
      footer={<>Remembered it? <Link href="/login" className="inline-flex min-h-12 items-center font-semibold text-primary underline underline-offset-4">Back to log in</Link></>}
    >
      <form onSubmit={send} noValidate className="space-y-6">
        {message && <Alert tone="error">{message}</Alert>}
        <TextField label="Email address" type="email" inputMode="email" required autoComplete="email" value={email} error={error || undefined}
          onChange={(event) => { setEmail(event.target.value); setError(""); }} placeholder="name@example.com" />
        <Button type="submit" size="lg" disabled={loading} className="w-full" icon={<Send aria-hidden className="size-6" />}>
          {loading ? "Sending…" : "Send me the link"}
        </Button>
      </form>
    </AuthCard>
  );
}
