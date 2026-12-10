"use client";

import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, Building2, Check, Save, Trash2 } from "lucide-react";
import { supabase } from "@/lib/supabase";
import { useService, useServices } from "@/lib/portalData";
import { Alert, Button, Card, TextAreaField, TextField, Loading } from "@/components/ui";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { useAdmin } from "@/components/admin/AdminProvider";

type Form = { icon: string; title: string; category: string; description: string; office: string; eligibility: string; details: string; requirements: string };
const blank: Form = { icon: "📋", title: "", category: "", description: "", office: "", eligibility: "", details: "", requirements: "" };
const iconChoices = ["📋", "💰", "🏥", "💊", "🪪", "🤝", "🏠", "🚌", "🍚", "📞"];

const lines = (text: string) => text.split("\n").map((line) => line.trim()).filter(Boolean);

export default function AdminServiceEditorPage() {
  const { id } = useParams<{ id: string }>();
  const isNew = id === "new";
  const router = useRouter();
  const { notify } = useAdmin();
  const service = useService(id);
  const all = useServices();
  const [form, setForm] = useState<Form>(blank);
  const [loadedFor, setLoadedFor] = useState<string | null>(null);
  const [errors, setErrors] = useState<Partial<Record<keyof Form, string>>>({});
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Fill the form once the service has loaded.
  useEffect(() => {
    const item = service.data;
    if (isNew || !item || loadedFor === item.id) return;
    queueMicrotask(() => {
      setForm({ icon: item.icon, title: item.title, category: item.category, description: item.description, office: item.office,
        eligibility: (item.eligibility ?? []).join("\n"), details: item.details.join("\n"), requirements: item.requirements.join("\n") });
      setLoadedFor(item.id);
    });
  }, [isNew, service.data, loadedFor]);

  function set<K extends keyof Form>(key: K, value: string) {
    setForm((current) => ({ ...current, [key]: value }));
    setErrors((current) => ({ ...current, [key]: undefined }));
  }

  const hasEligibility = all.data.some((item) => Array.isArray(item.eligibility));

  async function save(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const found: Partial<Record<keyof Form, string>> = {};
    if (!form.title.trim()) found.title = "Enter the service name.";
    if (!form.category.trim()) found.category = "Enter a category, such as Health.";
    if (!form.description.trim()) found.description = "Enter one sentence about the service.";
    if (!form.office.trim()) found.office = "Enter the office seniors should ask.";
    setErrors(found);
    if (Object.keys(found).length > 0) {
      setMessage("Please fill in the fields marked below.");
      return;
    }
    setMessage("");
    setSaving(true);
    const payload = {
      icon: form.icon.trim() || "📋",
      title: form.title.trim(),
      category: form.category.trim(),
      description: form.description.trim(),
      office: form.office.trim(),
      details: lines(form.details),
      requirements: lines(form.requirements),
      // Only sent once the database has the column (migration 202612100003), so saving never fails before that.
      ...(hasEligibility ? { eligibility: lines(form.eligibility) } : {}),
    };
    const result = isNew
      ? await supabase.from("services").insert(payload)
      : await supabase.from("services").update(payload).eq("id", id);
    setSaving(false);
    if (result.error) {
      setMessage(`Not saved: ${result.error.message}`);
      return;
    }
    notify(isNew ? `“${payload.title}” was added.` : `“${payload.title}” was saved.`);
    router.push("/admin/services");
  }

  async function remove() {
    const { error } = await supabase.from("services").delete().eq("id", id);
    setConfirmDelete(false);
    if (error) {
      setMessage(`Could not delete: ${error.message}`);
      return;
    }
    notify(`“${form.title}” was deleted.`);
    router.push("/admin/services");
  }

  const back = (
    <Link href="/admin/services" className="mb-5 inline-flex min-h-12 items-center gap-2 rounded-xl px-2 font-semibold text-primary underline underline-offset-4">
      <ArrowLeft aria-hidden className="size-5" />All services
    </Link>
  );

  if (!isNew && service.loading) return <>{back}<Loading label="Loading…" height="h-96" /></>;
  if (!isNew && (service.error || !service.data)) {
    return <>{back}<Alert tone="error" title={service.error ? "Could not load this service." : "This service was not found."} /></>;
  }

  const categories = [...new Set(all.data.map((item) => item.category))];
  const previewEligibility = hasEligibility ? lines(form.eligibility) : [];
  const previewDetails = lines(form.details);
  const previewRequirements = lines(form.requirements);

  return (
    <>
      {back}
      <h1 className="mb-6 font-display text-3xl font-semibold">{isNew ? "Add a service" : `Edit “${form.title || "service"}”`}</h1>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
        <form onSubmit={save} noValidate className="space-y-5 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line">
          {message && <Alert tone="error">{message}</Alert>}
          <TextField label="Service name" required maxLength={200} value={form.title} error={errors.title} onChange={(event) => set("title", event.target.value)} />
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <TextField label="Category" required maxLength={200} list="category-options" value={form.category} error={errors.category}
                hint="Seniors filter services by this." onChange={(event) => set("category", event.target.value)} />
              <datalist id="category-options">{categories.map((name) => <option key={name} value={name} />)}</datalist>
            </div>
            <div>
              <TextField label="Icon" maxLength={8} value={form.icon} hint="One emoji." onChange={(event) => set("icon", event.target.value)} />
              <div className="mt-2 flex flex-wrap gap-1" role="group" aria-label="Quick icon choices">
                {iconChoices.map((icon) => (
                  <button key={icon} type="button" onClick={() => set("icon", icon)} aria-label={`Use ${icon}`} aria-pressed={form.icon === icon}
                    className={`flex size-11 items-center justify-center rounded-lg text-2xl ${form.icon === icon ? "bg-primary-tint ring-2 ring-primary" : "hover:bg-surface-tint"}`}>{icon}</button>
                ))}
              </div>
            </div>
          </div>
          <TextField label="Short description" required maxLength={200} value={form.description} error={errors.description}
            hint="One plain sentence. Shown on the service card." onChange={(event) => set("description", event.target.value)} />
          <TextField label="Where seniors should ask" required maxLength={200} value={form.office} error={errors.office}
            hint="Office name, and address or phone if you have it." onChange={(event) => set("office", event.target.value)} />
          {hasEligibility && (
            <TextAreaField label="Who can get this" rows={3} maxLength={3000} value={form.eligibility}
              hint="One line each, for example: Senior citizens aged 60 or older. Shown first on the service page." onChange={(event) => set("eligibility", event.target.value)} />
          )}
          <TextAreaField label="What this service offers" rows={5} maxLength={5000} value={form.details}
            hint="One item per line." onChange={(event) => set("details", event.target.value)} />
          <TextAreaField label="What to bring" rows={5} maxLength={5000} value={form.requirements}
            hint="One item per line. Seniors can tick these off." onChange={(event) => set("requirements", event.target.value)} />
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
            <div className="flex flex-wrap gap-3">
              <Button type="submit" disabled={saving} icon={<Save aria-hidden className="size-5" />}>{saving ? "Saving…" : isNew ? "Add service" : "Save changes"}</Button>
              <Link href="/admin/services" className="inline-flex min-h-12 items-center rounded-xl px-4 font-semibold text-primary underline underline-offset-4">Cancel</Link>
            </div>
            {!isNew && <Button variant="danger" onClick={() => setConfirmDelete(true)} icon={<Trash2 aria-hidden className="size-5" />}>Delete</Button>}
          </div>
        </form>

        {/* Live preview, styled like the senior portal (cream, larger text) */}
        <section aria-labelledby="preview-heading" className="h-fit xl:sticky xl:top-6">
          <h2 id="preview-heading" className="mb-3 font-display text-xl font-semibold">How seniors will see it</h2>
          <div data-area="senior" className="space-y-4 rounded-2xl bg-bg p-5 text-lg ring-1 ring-line">
            <Card className="p-5">
              <span aria-hidden className="flex size-14 items-center justify-center rounded-2xl bg-primary-tint text-3xl">{form.icon || "📋"}</span>
              <p className="mt-3 text-base font-semibold text-primary">{form.category || "Category"}</p>
              <p className="font-display text-2xl font-semibold">{form.title || "Service name"}</p>
              <p className="mt-1 text-ink-muted">{form.description || "Short description"}</p>
            </Card>
            <Card className="p-5">
              {previewEligibility.length > 0 && (
                <>
                  <p className="font-display text-xl font-semibold">Who can get this</p>
                  <ul className="mb-5 mt-2 space-y-1">{previewEligibility.map((line, index) => <li key={index} className="flex gap-2"><Check aria-hidden className="mt-1 size-5 shrink-0 text-primary" />{line}</li>)}</ul>
                </>
              )}
              <p className="font-display text-xl font-semibold">What this service offers</p>
              {previewDetails.length === 0
                ? <p className="mt-2 text-ink-muted">Seniors will see: “The office has not listed the details yet.”</p>
                : <ul className="mt-2 space-y-1">{previewDetails.map((line, index) => <li key={index} className="flex gap-2"><Check aria-hidden className="mt-1 size-5 shrink-0 text-primary" />{line}</li>)}</ul>}
              <p className="mt-5 font-display text-xl font-semibold">What to bring</p>
              {previewRequirements.length === 0
                ? <p className="mt-2 text-ink-muted">Seniors will see: “The office has not listed what to bring yet.”</p>
                : <ul className="mt-2 space-y-1">{previewRequirements.map((line, index) => <li key={index} className="flex gap-2"><span aria-hidden className="mt-1 size-5 shrink-0 rounded border-2 border-line-strong" />{line}</li>)}</ul>}
            </Card>
            <div className="flex gap-3 rounded-2xl bg-primary-tint p-4 text-primary-strong">
              <Building2 aria-hidden className="mt-1 size-6 shrink-0" />
              <p><strong>Where to ask:</strong> {form.office || "Office"}</p>
            </div>
          </div>
        </section>
      </div>

      <ConfirmDialog open={confirmDelete} danger title={`Delete “${form.title}”?`} confirmLabel="Delete service"
        onConfirm={() => void remove()} onCancel={() => setConfirmDelete(false)}>
        Seniors will no longer see this service. Requests already sent keep the service name. This cannot be undone.
      </ConfirmDialog>
    </>
  );
}
