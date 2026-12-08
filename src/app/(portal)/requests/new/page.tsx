"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Check, Pencil, RotateCcw, Send } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useSession } from "@/lib/useSession";
import { useServices } from "@/lib/portalData";
import { portalLinks } from "@/lib/site";
import { Alert, Button, LinkButton, PageHeader, TextAreaField, TextField } from "@/components/ui";
import { LoginPrompt } from "@/components/portal/LoginPrompt";

const steps = [
  { short: "Service", title: "Which service do you need?", help: "Choose one. If you are not sure, choose the last option." },
  { short: "About you", title: "About you", help: "So the office knows who you are and how to reach you." },
  { short: "More details", title: "Anything else?", help: "This is optional. You can skip it." },
  { short: "Check and send", title: "Check and send", help: "Please check your answers. Press “Change” to fix anything." },
];
const NOT_SURE = "Not sure – please help me choose";

type Draft = { serviceName: string; name: string; contact: string; message: string };
type Errors = Partial<Record<"service" | "name" | "contact", string>>;

const draftKey = (userId: string) => `seniorassist-request-draft:${userId}`;

function phoneProblem(value: string) {
  const text = value.trim();
  if (!text) return "";
  const digits = text.replace(/\D/g, "");
  return /^[0-9+()\-\s]+$/.test(text) && digits.length >= 7 && digits.length <= 15
    ? ""
    : "Please check the phone number. Use numbers only, for example 0917 123 4567.";
}

function stepFromUrl() {
  const value = Number(new URLSearchParams(window.location.search).get("step"));
  return value >= 1 && value <= steps.length ? value : 1;
}

export default function NewRequestPage() {
  const router = useRouter();
  const { user, loading } = useSession();
  const services = useServices();
  const [step, setStep] = useState(1);
  const [draft, setDraft] = useState<Draft>({ serviceName: "", name: "", contact: "", message: "" });
  const [errors, setErrors] = useState<Errors>({});
  const [ready, setReady] = useState(false);
  const [restored, setRestored] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);

  // Load once the account and services are known: saved draft, the service from the link, the step in the address.
  useEffect(() => {
    if (ready || !user || services.loading) return;
    let saved: Partial<Draft> = {};
    try {
      saved = JSON.parse(localStorage.getItem(draftKey(user.id)) || "{}");
    } catch {
      saved = {};
    }
    const fromLink = services.data.find((item) => item.id === new URLSearchParams(window.location.search).get("service"));
    queueMicrotask(() => {
      setDraft({
        serviceName: fromLink?.title || saved.serviceName || "",
        name: saved.name || user.user_metadata?.full_name || "",
        contact: saved.contact || "",
        message: saved.message || "",
      });
      setRestored(Boolean(saved.contact || saved.message || (saved.serviceName && !fromLink)));
      setStep(stepFromUrl());
      setReady(true);
    });
  }, [ready, user, services.loading, services.data]);

  // Keep what they typed on this device until it is sent.
  useEffect(() => {
    if (ready && user) localStorage.setItem(draftKey(user.id), JSON.stringify(draft));
  }, [ready, user, draft]);

  // The browser Back button moves between steps.
  useEffect(() => {
    const onBack = () => setStep(stepFromUrl());
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, []);

  // Never show a step whose earlier required answers are missing.
  const maxStep = !draft.serviceName ? 1 : !draft.name.trim() || phoneProblem(draft.contact) ? 2 : steps.length;
  const shown = Math.min(step, maxStep);

  // Move keyboard and screen reader focus to the new step's heading.
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus();
  }, [shown]);

  function goTo(next: number) {
    const params = new URLSearchParams(window.location.search);
    params.set("step", String(next));
    window.history.pushState(null, "", `${portalLinks.newRequest()}?${params}`);
    setStep(next);
    setSubmitError("");
    window.scrollTo({ top: 0 });
  }

  function update<K extends keyof Draft>(key: K, value: Draft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
    if (key === "serviceName") setErrors((current) => ({ ...current, service: undefined }));
    if (key === "name" || key === "contact") setErrors((current) => ({ ...current, [key]: undefined }));
  }

  function next() {
    if (shown === 1 && !draft.serviceName) {
      setErrors({ service: "Please choose a service, or choose “Not sure”." });
      return;
    }
    if (shown === 2) {
      const found: Errors = {};
      if (!draft.name.trim()) found.name = "Please enter your full name.";
      const phone = phoneProblem(draft.contact);
      if (phone) found.contact = phone;
      if (found.name || found.contact) {
        setErrors(found);
        return;
      }
    }
    setErrors({});
    goTo(shown + 1);
  }

  function startOver() {
    if (user) localStorage.removeItem(draftKey(user.id));
    setDraft({ serviceName: "", name: user?.user_metadata?.full_name || "", contact: "", message: "" });
    setErrors({});
    setRestored(false);
    goTo(1);
  }

  async function send() {
    if (!user || submitting) return;
    setSubmitting(true);
    setSubmitError("");
    const { data, error } = await supabase.from("assistance_requests").insert({
      user_id: user.id,
      full_name: draft.name.trim(),
      contact_number: draft.contact.trim() || null,
      service_type: draft.serviceName,
      message: draft.message.trim() || null,
      status: "pending",
    }).select("id").single();
    setSubmitting(false);
    if (error || !data) {
      setSubmitError("Your request was not sent. Please check your internet connection and press “Send request” again. Your answers are still here.");
      return;
    }
    localStorage.removeItem(draftKey(user.id));
    router.push(`${portalLinks.requests}/${encodeURIComponent(String(data.id))}?sent=1`);
  }

  if (loading) return <PageHeader title="Ask for help" description="Loading…" />;
  if (!user) {
    return (
      <>
        <PageHeader title="Ask for help" />
        <LoginPrompt title="Please log in to ask for help">You need a free account so the office can reply and you can follow your request.</LoginPrompt>
      </>
    );
  }

  const current = steps[shown - 1];
  const options = [...services.data.map((item) => ({ value: item.title, icon: item.icon, description: item.description })),
    { value: NOT_SURE, icon: "💬", description: "The office will help you find the right service." }];

  return (
    <>
      <Link href={portalLinks.requests} className="mb-6 inline-flex min-h-12 items-center gap-2 rounded-xl px-2 text-lg font-semibold text-primary underline underline-offset-4">
        <ArrowLeft aria-hidden className="size-5" />Back to my requests
      </Link>
      <PageHeader title="Ask for help" />

      {/* Progress */}
      <div className="mb-8 max-w-3xl">
        <p className="text-xl font-semibold">Step {shown} of {steps.length}<span className="font-normal text-ink-muted"> · {current.short}</span></p>
        <ol className="mt-3 grid grid-cols-4 gap-2" aria-label="Steps">
          {steps.map((item, index) => {
            const number = index + 1;
            const state = number < shown ? "done" : number === shown ? "current" : "todo";
            return (
              <li key={item.short} aria-current={state === "current" ? "step" : undefined}>
                <span aria-hidden className={`block h-2.5 rounded-full ${state === "done" ? "bg-primary" : state === "current" ? "bg-accent" : "bg-line"}`} />
                <span className={`mt-2 hidden text-base sm:block ${state === "todo" ? "text-ink-muted" : "font-semibold text-ink"}`}>
                  {state === "done" && <Check aria-hidden className="mr-1 inline size-4 text-primary" />}{item.short}
                </span>
                <span className="sr-only">{item.short}{state === "done" ? " (done)" : state === "current" ? " (this step)" : ""}</span>
              </li>
            );
          })}
        </ol>
      </div>

      {restored && shown < steps.length && (
        <Alert tone="info" className="mb-6 max-w-3xl" title="We kept what you typed last time."
          action={<Button variant="secondary" onClick={startOver} icon={<RotateCcw aria-hidden className="size-5" />}>Start over</Button>} />
      )}

      <form noValidate onSubmit={(event) => { event.preventDefault(); if (shown < steps.length) next(); else void send(); }}
        className="max-w-3xl rounded-3xl bg-surface p-6 shadow-sm ring-1 ring-line sm:p-8">
        <h2 ref={headingRef} tabIndex={-1} className="font-display text-3xl font-semibold outline-none">{current.title}</h2>
        <p className="mt-2 text-lg text-ink-muted">{current.help}</p>

        <div className="mt-7">
          {!ready ? (
            <p className="text-lg text-ink-muted">Loading…</p>
          ) : shown === 1 ? (
            <fieldset aria-describedby={errors.service ? "service-error" : undefined}>
              <legend className="sr-only">{current.title}</legend>
              {errors.service && <p id="service-error" role="alert" className="mb-4 text-lg font-semibold text-status-declined">{errors.service}</p>}
              <div className="grid gap-3 sm:grid-cols-2">
                {options.map((option) => {
                  const checked = draft.serviceName === option.value;
                  return (
                    <label key={option.value}
                      className={`flex cursor-pointer items-start gap-4 rounded-2xl border-2 p-5 transition-colors ${checked ? "border-primary bg-primary-tint" : "border-line-strong bg-surface hover:bg-primary-tint/60"}`}>
                      <input type="radio" name="service" value={option.value} checked={checked}
                        onChange={() => update("serviceName", option.value)} className="mt-1 size-6 shrink-0 accent-primary" />
                      <span aria-hidden className="text-3xl">{option.icon}</span>
                      <span className="min-w-0">
                        <span className="block text-xl font-bold text-ink">{option.value}</span>
                        <span className="mt-1 block text-base text-ink-muted">{option.description}</span>
                      </span>
                    </label>
                  );
                })}
              </div>
            </fieldset>
          ) : shown === 2 ? (
            <div className="space-y-6">
              <TextField label="Your full name" required maxLength={100} autoComplete="name" value={draft.name}
                error={errors.name} onChange={(event) => update("name", event.target.value)} />
              <TextField label="Phone number" optional hint="So the office can call you back. For example 0917 123 4567."
                type="tel" inputMode="tel" autoComplete="tel" maxLength={20} value={draft.contact}
                error={errors.contact} onChange={(event) => update("contact", event.target.value)} />
            </div>
          ) : shown === 3 ? (
            <TextAreaField label="Tell the office more" optional rows={6} maxLength={1000}
              hint="For example: what you need, and the best time to reach you."
              value={draft.message} onChange={(event) => update("message", event.target.value)} />
          ) : (
            <>
              <dl className="divide-y divide-line rounded-2xl ring-1 ring-line">
                {[
                  { label: "Service", value: draft.serviceName, step: 1 },
                  { label: "Your name", value: draft.name.trim(), step: 2 },
                  { label: "Phone number", value: draft.contact.trim() || "Not given", step: 2 },
                  { label: "More details", value: draft.message.trim() || "Nothing added", step: 3 },
                ].map((row) => (
                  <div key={row.label} className="flex flex-wrap items-start justify-between gap-3 p-5">
                    <div className="min-w-0 flex-1 basis-60">
                      <dt className="text-base font-semibold text-ink-muted">{row.label}</dt>
                      <dd className="mt-1 whitespace-pre-wrap break-words text-xl text-ink">{row.value}</dd>
                    </div>
                    <Button variant="secondary" onClick={() => goTo(row.step)} aria-label={`Change ${row.label.toLowerCase()}`}
                      icon={<Pencil aria-hidden className="size-5" />}>Change</Button>
                  </div>
                ))}
              </dl>
              <p className="mt-5 text-base text-ink-muted">Please use test information until the office has approved this system for real requests.</p>
              {submitError && <Alert tone="error" className="mt-5">{submitError}</Alert>}
            </>
          )}
        </div>

        <div className="mt-8 flex flex-wrap-reverse items-center justify-between gap-3 border-t border-line pt-6">
          {shown === 1
            ? <LinkButton href={portalLinks.requests} variant="quiet">Cancel</LinkButton>
            : <Button variant="secondary" size="lg" onClick={() => goTo(shown - 1)} icon={<ArrowLeft aria-hidden className="size-6" />}>Back</Button>}
          {shown < steps.length ? (
            <Button type="submit" size="lg" disabled={!ready}>
              {shown === 3 && !draft.message.trim() ? "Skip this step" : "Continue"}<ArrowRight aria-hidden className="size-6" />
            </Button>
          ) : (
            <Button type="submit" size="lg" disabled={submitting} icon={<Send aria-hidden className="size-6" />}>
              {submitting ? "Sending…" : "Send request"}
            </Button>
          )}
        </div>
      </form>
    </>
  );
}
