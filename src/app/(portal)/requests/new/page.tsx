"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, Send } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/useSession";
import { useServices } from "@/lib/portalData";
import { portalLinks } from "@/lib/site";
import { Alert, Button, LinkButton, PageHeader, SelectField, TextAreaField, TextField } from "@/components/ui";
import { LoginPrompt } from "@/components/portal/LoginPrompt";

export default function NewRequestPage() {
  const router = useRouter();
  const { user, loading } = useSession();
  const services = useServices();
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [serviceName, setServiceName] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Fill in the name from the account, once it is known.
  useEffect(() => {
    const fullName = user?.user_metadata?.full_name;
    if (fullName) queueMicrotask(() => setName((current) => current || fullName));
  }, [user]);

  // Pre-select the service the person came from (?service=<id>), or the first one.
  useEffect(() => {
    if (services.data.length === 0) return;
    const fromLink = new URLSearchParams(window.location.search).get("service");
    const match = services.data.find((item) => item.id === fromLink);
    queueMicrotask(() => setServiceName((current) => current || match?.title || services.data[0].title));
  }, [services.data]);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || submitting) return;
    if (!name.trim()) {
      setError("Please enter your full name.");
      return;
    }
    setSubmitting(true);
    setError("");
    const { error: insertError } = await supabase.from("assistance_requests").insert({
      user_id: user.id,
      full_name: name.trim(),
      contact_number: contact.trim() || null,
      service_type: serviceName,
      message: message.trim() || null,
      status: "pending",
    });
    setSubmitting(false);
    if (insertError) {
      setError(`Your request was not sent. Please try again. (${insertError.message})`);
      return;
    }
    router.push(`${portalLinks.requests}?sent=1`);
  }

  const back = (
    <Link href={portalLinks.requests} className="mb-6 inline-flex min-h-12 items-center gap-2 rounded-xl px-2 text-lg font-semibold text-primary underline underline-offset-4">
      <ArrowLeft aria-hidden className="size-5" />Back to my requests
    </Link>
  );

  if (loading) return <PageHeader title="Ask for help" description="Loading…" />;
  if (!user) {
    return (
      <>
        <PageHeader title="Ask for help" />
        <LoginPrompt title="Please log in to ask for help">You need a free account so the office can reply and you can follow your request.</LoginPrompt>
      </>
    );
  }

  return (
    <>
      {back}
      <PageHeader title="Ask for help" description="Tell the office which service you need. They will review your request and update its status." />
      <form onSubmit={submit} noValidate className="max-w-2xl space-y-6 rounded-3xl bg-surface p-6 shadow-sm ring-1 ring-line sm:p-8">
        {error && <Alert tone="error">{error}</Alert>}
        <TextField label="Your full name" required maxLength={100} autoComplete="name" value={name}
          error={error && !name.trim() ? "Please enter your full name." : undefined}
          onChange={(event) => setName(event.target.value)} />
        <TextField label="Phone number" optional hint="So the office can call you back." type="tel" inputMode="tel" autoComplete="tel" maxLength={100}
          value={contact} onChange={(event) => setContact(event.target.value)} />
        <SelectField label="Which service do you need?" required value={serviceName} onChange={(event) => setServiceName(event.target.value)}
          disabled={services.loading}>
          {services.loading && <option value="">Loading services…</option>}
          {services.data.map((item) => <option key={item.id} value={item.title}>{item.title}</option>)}
        </SelectField>
        <TextAreaField label="Tell us more" optional hint="For example: what you need, and the best time to reach you." maxLength={1000}
          value={message} onChange={(event) => setMessage(event.target.value)} />
        <p className="text-base text-ink-muted">Please use test information until the office has approved this system for real requests.</p>
        <div className="flex flex-wrap gap-3">
          <Button type="submit" size="lg" disabled={submitting || services.data.length === 0} icon={<Send aria-hidden className="size-6" />}>
            {submitting ? "Sending…" : "Send request"}
          </Button>
          <LinkButton href={portalLinks.requests} size="lg" variant="secondary">Cancel</LinkButton>
        </div>
      </form>
    </>
  );
}
