"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut, Plus, RefreshCw } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Announcement, AssistanceRequest, Role, Service, RequestStatus } from "@/lib/models";
import { requestStatuses, statusLabel } from "@/lib/models";
import { useSession } from "@/lib/useSession";
import { formatLongDateTime, shortReference } from "@/lib/format";
import { Alert, Button, Card, EmptyState, StatusBadge, TextAreaField, TextField, buttonClass } from "@/components/ui";

type Profile = { id: string; full_name: string | null; email: string | null; role: Role };
type Section = "Requests" | "Services" | "Announcements" | "Users";
type ServiceDraft = Omit<Service, "id"> & { id?: string };
type AnnouncementDraft = { id?: string; title: string; body: string; published: boolean };

const blankService: ServiceDraft = { icon: "📋", title: "", category: "", description: "", details: [], requirements: [], office: "" };
const blankAnnouncement: AnnouncementDraft = { title: "", body: "", published: false };
const sections: Section[] = ["Requests", "Services", "Announcements", "Users"];

export default function AdminPage() {
  const router = useRouter();
  const { user, role, loading, signOut } = useSession();
  const authorized = role === "admin";
  const [section, setSection] = useState<Section>("Requests");
  const [requests, setRequests] = useState<AssistanceRequest[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [serviceDraft, setServiceDraft] = useState<ServiceDraft | null>(null);
  const [announcementDraft, setAnnouncementDraft] = useState<AnnouncementDraft | null>(null);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const loadAll = useCallback(async () => {
    const [requestResult, serviceResult, announcementResult, profileResult] = await Promise.all([
      supabase.from("assistance_requests").select("id,user_id,full_name,contact_number,service_type,message,status,created_at").order("created_at", { ascending: false }),
      supabase.from("services").select("id,icon,title,category,description,details,requirements,office").order("title"),
      supabase.from("announcements").select("id,title,body,published,created_at").order("created_at", { ascending: false }),
      supabase.from("profiles").select("id,full_name,email,role").order("email"),
    ]);
    const failed = [requestResult, serviceResult, announcementResult, profileResult].find((result) => result.error);
    if (failed?.error) {
      setError(`Could not load admin data: ${failed.error.message}`);
      return;
    }
    setError("");
    setRequests((requestResult.data || []) as AssistanceRequest[]);
    setServices((serviceResult.data || []) as Service[]);
    setAnnouncements((announcementResult.data || []) as Announcement[]);
    setProfiles((profileResult.data || []) as Profile[]);
  }, []);

  useEffect(() => {
    if (authorized) queueMicrotask(() => void loadAll());
  }, [authorized, loadAll]);

  // Admin pages use the denser 16px base, whatever text size the senior site is set to.
  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-area-root", "admin");
    return () => root.removeAttribute("data-area-root");
  }, []);

  async function logOut() {
    await signOut();
    router.push("/login");
  }

  async function updateStatus(id: string | number, status: RequestStatus) {
    setNotice("");
    const { error: updateError } = await supabase.from("assistance_requests").update({ status }).eq("id", id);
    if (updateError) setError(updateError.message);
    else { setNotice(`Status changed to ${statusLabel[status]}.`); await loadAll(); }
  }

  async function saveService(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!serviceDraft || saving) return;
    setSaving(true);
    const payload = {
      title: serviceDraft.title.trim(), category: serviceDraft.category.trim(),
      description: serviceDraft.description.trim(), details: serviceDraft.details.filter(Boolean),
      requirements: serviceDraft.requirements.filter(Boolean), office: serviceDraft.office.trim(),
      icon: serviceDraft.icon.trim() || "📋",
    };
    const result = serviceDraft.id
      ? await supabase.from("services").update(payload).eq("id", serviceDraft.id)
      : await supabase.from("services").insert(payload);
    setSaving(false);
    if (result.error) { setError(result.error.message); return; }
    setServiceDraft(null);
    setNotice("Service saved.");
    await loadAll();
  }

  async function deleteService(id: string) {
    if (!window.confirm("Delete this service? Existing requests will keep their service name.")) return;
    const { error: deleteError } = await supabase.from("services").delete().eq("id", id);
    if (deleteError) setError(deleteError.message);
    else { setNotice("Service deleted."); await loadAll(); }
  }

  async function saveAnnouncement(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!announcementDraft || saving) return;
    setSaving(true);
    const payload = { title: announcementDraft.title.trim(), body: announcementDraft.body.trim(), published: announcementDraft.published };
    const result = announcementDraft.id
      ? await supabase.from("announcements").update(payload).eq("id", announcementDraft.id)
      : await supabase.from("announcements").insert(payload);
    setSaving(false);
    if (result.error) { setError(result.error.message); return; }
    setAnnouncementDraft(null);
    setNotice("Announcement saved.");
    await loadAll();
  }

  async function deleteAnnouncement(id: string) {
    if (!window.confirm("Delete this announcement?")) return;
    const { error: deleteError } = await supabase.from("announcements").delete().eq("id", id);
    if (deleteError) setError(deleteError.message);
    else { setNotice("Announcement deleted."); await loadAll(); }
  }

  async function changeRole(id: string, newRole: Role) {
    const { error: roleError } = await supabase.rpc("set_user_role", { target_user_id: id, new_role: newRole });
    if (roleError) setError(roleError.message);
    else { setNotice("User role updated."); await loadAll(); }
  }

  if (loading) return <div data-area="admin" className="min-h-screen bg-bg p-8 text-lg text-ink">Checking administrator access…</div>;
  if (!authorized) return <div data-area="admin" className="min-h-screen bg-bg p-8 text-ink">
    <Card className="mx-auto max-w-xl p-8">
      <h1 className="font-display text-3xl font-semibold">Administrator access required</h1>
      <p className="mt-3 text-lg">{user ? "Your account does not have the administrator role." : "Please log in with an administrator account."}</p>
      <Link href={user ? "/dashboard" : "/login"} className={buttonClass("primary", "md", "mt-6")}>{user ? "Return home" : "Go to login"}</Link>
    </Card>
  </div>;

  const stats: [string, number][] = [
    ["Pending requests", requests.filter((item) => item.status === "pending").length],
    ["All requests", requests.length],
    ["Services", services.length],
    ["Published announcements", announcements.filter((item) => item.published).length],
  ];

  return <div data-area="admin" className="min-h-screen bg-bg text-ink">
    <header className="bg-chrome text-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-8">
        <div className="flex items-center gap-3">
          <span className="font-display text-2xl font-semibold">SeniorAssist</span>
          <span className="rounded-md bg-accent px-2.5 py-1 text-sm font-bold tracking-wide text-ink">ADMIN</span>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <span className="text-base">Signed in as <strong>{user?.user_metadata?.full_name || user?.email}</strong></span>
          <button type="button" onClick={() => void logOut()}
            className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-white/70 px-4 font-semibold hover:bg-chrome-strong">
            <LogOut aria-hidden className="size-5" />Log out
          </button>
        </div>
      </div>
    </header>

    <main className="mx-auto max-w-6xl p-4 sm:p-8">
      <div className="mb-7">
        <h1 className="font-display text-3xl font-semibold">Admin area</h1>
        <p className="mt-1 text-ink-muted">Manage requests, service information, announcements, and account roles.</p>
      </div>
      <nav aria-label="Admin sections" className="mb-6 flex flex-wrap gap-2">
        {sections.map((item) => <button key={item} onClick={() => { setSection(item); setNotice(""); setError(""); }} aria-current={section === item ? "page" : undefined}
          className={`min-h-12 rounded-xl px-5 font-semibold transition-colors ${section === item ? "bg-primary text-white" : "bg-surface text-ink ring-1 ring-line hover:bg-primary-tint"}`}>{item}</button>)}
      </nav>
      {notice && <Alert tone="success" className="mb-5">{notice}</Alert>}
      {error && <Alert tone="error" className="mb-5" title={error}
        action={<Button variant="secondary" onClick={() => void loadAll()} icon={<RefreshCw aria-hidden className="size-5" />}>Refresh</Button>} />}
      <div className="mb-7 grid gap-4 sm:grid-cols-4">
        {stats.map(([label, count]) =>
          <div key={label} className="rounded-2xl bg-surface p-5 shadow-sm ring-1 ring-line"><p className="text-ink-muted">{label}</p><p className="mt-1 font-display text-4xl font-semibold text-primary">{count}</p></div>)}
      </div>

      {section === "Requests" && <section>
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-2xl font-semibold">Assistance requests ({requests.length})</h2>
          <Button variant="secondary" onClick={() => void loadAll()} icon={<RefreshCw aria-hidden className="size-5" />}>Refresh</Button></div>
        <div className="space-y-4">{requests.map((item) => <Card key={item.id} className="p-5">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-3"><h3 className="text-xl font-bold">{item.service_type}</h3><StatusBadge status={item.status} /></div>
              <p className="mt-1 text-ink-muted">{item.full_name} · {item.contact_number || "No contact number"}</p>
              <p className="mt-1 text-ink-muted">{formatLongDateTime(item.created_at)} · {shortReference(item.id)}</p>
            </div>
            <label className="font-semibold">Change status
              <select className="ml-2 min-h-12 rounded-xl border-2 border-line-strong bg-surface px-3 font-normal" value={item.status}
                onChange={(event) => void updateStatus(item.id, event.target.value as RequestStatus)}>
                {requestStatuses.map((status) => <option key={status} value={status}>{statusLabel[status]}</option>)}
              </select></label>
          </div>
          {item.message && <p className="mt-4 whitespace-pre-wrap border-t border-line pt-4">{item.message}</p>}
        </Card>)}</div>
        {requests.length === 0 && <EmptyState title="No requests yet">New requests from seniors will appear here.</EmptyState>}
      </section>}

      {section === "Services" && <section>
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-2xl font-semibold">Services ({services.length})</h2>
          <Button onClick={() => setServiceDraft({ ...blankService })} icon={<Plus aria-hidden className="size-5" />}>Add service</Button></div>
        {serviceDraft && <form onSubmit={saveService} className="mb-6 grid gap-5 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line sm:grid-cols-2">
          <h3 className="font-display text-xl font-semibold sm:col-span-2">{serviceDraft.id ? "Edit service" : "New service"}</h3>
          <TextField label="Title" required maxLength={200} value={serviceDraft.title} onChange={(event) => setServiceDraft({ ...serviceDraft, title: event.target.value })} />
          <TextField label="Category" required maxLength={200} value={serviceDraft.category} onChange={(event) => setServiceDraft({ ...serviceDraft, category: event.target.value })} />
          <TextField label="Icon" hint="One emoji, such as 📋" maxLength={200} value={serviceDraft.icon} onChange={(event) => setServiceDraft({ ...serviceDraft, icon: event.target.value })} />
          <TextField label="Responsible office" required maxLength={200} value={serviceDraft.office} onChange={(event) => setServiceDraft({ ...serviceDraft, office: event.target.value })} />
          <TextField label="Description" required wide maxLength={200} value={serviceDraft.description} onChange={(event) => setServiceDraft({ ...serviceDraft, description: event.target.value })} />
          <TextAreaField label="What this service offers" hint="One item per line." rows={5} maxLength={5000} value={serviceDraft.details.join("\n")}
            onChange={(event) => setServiceDraft({ ...serviceDraft, details: event.target.value.split("\n").map((line) => line.trim()) })} />
          <TextAreaField label="What to bring" hint="One item per line." rows={5} maxLength={5000} value={serviceDraft.requirements.join("\n")}
            onChange={(event) => setServiceDraft({ ...serviceDraft, requirements: event.target.value.split("\n").map((line) => line.trim()) })} />
          <div className="flex gap-3 sm:col-span-2"><Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save service"}</Button>
            <Button variant="secondary" onClick={() => setServiceDraft(null)}>Cancel</Button></div>
        </form>}
        <div className="space-y-3">{services.map((item) => <Card key={item.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div><h3 className="text-lg font-bold"><span aria-hidden>{item.icon}</span> {item.title}</h3><p className="text-ink-muted">{item.category} · {item.description}</p></div>
          <div className="flex gap-3"><Button variant="secondary" onClick={() => setServiceDraft({ ...item })}>Edit</Button>
            <Button variant="danger" onClick={() => void deleteService(item.id)}>Delete</Button></div>
        </Card>)}</div>
      </section>}

      {section === "Announcements" && <section>
        <div className="mb-4 flex items-center justify-between gap-3"><h2 className="font-display text-2xl font-semibold">Announcements ({announcements.length})</h2>
          <Button onClick={() => setAnnouncementDraft({ ...blankAnnouncement })} icon={<Plus aria-hidden className="size-5" />}>Add announcement</Button></div>
        {announcementDraft && <form onSubmit={saveAnnouncement} className="mb-6 space-y-5 rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line">
          <h3 className="font-display text-xl font-semibold">{announcementDraft.id ? "Edit announcement" : "New announcement"}</h3>
          <TextField label="Title" required maxLength={200} value={announcementDraft.title} onChange={(event) => setAnnouncementDraft({ ...announcementDraft, title: event.target.value })} />
          <TextAreaField label="Message" required rows={5} maxLength={5000} value={announcementDraft.body} onChange={(event) => setAnnouncementDraft({ ...announcementDraft, body: event.target.value })} />
          <label className="flex min-h-12 items-center gap-3 text-lg font-semibold">
            <input type="checkbox" className="size-6 accent-primary" checked={announcementDraft.published}
              onChange={(event) => setAnnouncementDraft({ ...announcementDraft, published: event.target.checked })} />Publish now
          </label>
          <div className="flex gap-3"><Button type="submit" disabled={saving}>{saving ? "Saving…" : "Save announcement"}</Button>
            <Button variant="secondary" onClick={() => setAnnouncementDraft(null)}>Cancel</Button></div>
        </form>}
        <div className="space-y-3">{announcements.map((item) => <Card key={item.id} className="p-5">
          <div className="flex flex-wrap justify-between gap-4">
            <div><h3 className="text-lg font-bold">{item.title}</h3>
              <span className={`mt-1 inline-block rounded-full px-3 py-0.5 text-sm font-semibold ${item.published ? "bg-status-approved-bg text-status-approved" : "bg-surface-tint text-ink-muted"}`}>{item.published ? "Published" : "Draft"}</span></div>
            <div className="flex gap-3"><Button variant="secondary" onClick={() => setAnnouncementDraft({ id: item.id, title: item.title, body: item.body, published: item.published })}>Edit</Button>
              <Button variant="danger" onClick={() => void deleteAnnouncement(item.id)}>Delete</Button></div>
          </div>
          <p className="mt-3 whitespace-pre-wrap">{item.body}</p>
        </Card>)}</div>
      </section>}

      {section === "Users" && <section>
        <h2 className="mb-2 font-display text-2xl font-semibold">Account roles ({profiles.length})</h2>
        <p className="mb-5 text-ink-muted">New accounts start as users. Administrators can grant or remove administrator access for other accounts.</p>
        <div className="space-y-3">{profiles.map((profile) => <Card key={profile.id} className="flex flex-wrap items-center justify-between gap-4 p-5">
          <div><h3 className="text-lg font-bold">{profile.full_name || profile.email || profile.id}</h3><p className="text-ink-muted">{profile.email}</p></div>
          <label className="font-semibold">Role
            <select className="ml-2 min-h-12 rounded-xl border-2 border-line-strong bg-surface px-3 font-normal disabled:opacity-60" value={profile.role} disabled={profile.id === user?.id}
              onChange={(event) => void changeRole(profile.id, event.target.value as Role)}>
              <option value="user">User</option><option value="admin">Administrator</option>
            </select></label>
        </Card>)}</div>
      </section>}
    </main>
  </div>;
}
