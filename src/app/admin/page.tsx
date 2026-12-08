"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import type { Announcement, AssistanceRequest, Role, Service, RequestStatus } from "@/lib/models";
import { requestStatuses, statusLabel } from "@/lib/models";

type Profile = { id: string; full_name: string | null; email: string | null; role: Role };
type Section = "Requests" | "Services" | "Announcements" | "Users";
type ServiceDraft = Omit<Service, "id"> & { id?: string };
type AnnouncementDraft = { id?: string; title: string; body: string; published: boolean };

const blankService: ServiceDraft = { icon: "📋", title: "", category: "", description: "", details: [], requirements: [], office: "" };
const blankAnnouncement: AnnouncementDraft = { title: "", body: "", published: false };

export default function AdminPage() {
  const [user, setUser] = useState<User | null>(null);
  const [authorized, setAuthorized] = useState<boolean | null>(null);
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
    let active = true;
    async function checkAccess() {
      const { data: { user: currentUser } } = await supabase.auth.getUser();
      if (!active) return;
      setUser(currentUser);
      if (!currentUser) {
        setAuthorized(false);
        return;
      }
      const { data, error: profileError } = await supabase.from("profiles").select("role").eq("id", currentUser.id).single();
      if (!active) return;
      const allowed = !profileError && data?.role === "admin";
      setAuthorized(allowed);
      if (allowed) await loadAll();
    }
    void checkAccess();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!session) {
        setUser(null);
        setAuthorized(false);
        setRequests([]);
        setProfiles([]);
      }
    });
    return () => { active = false; subscription.unsubscribe(); };
  }, [loadAll]);

  async function updateStatus(id: string | number, status: RequestStatus) {
    setNotice("");
    const { error: updateError } = await supabase.from("assistance_requests").update({ status }).eq("id", id);
    if (updateError) setError(updateError.message);
    else { setNotice("Request status updated."); await loadAll(); }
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

  async function changeRole(id: string, role: Role) {
    const { error: roleError } = await supabase.rpc("set_user_role", { target_user_id: id, new_role: role });
    if (roleError) setError(roleError.message);
    else { setNotice("User role updated."); await loadAll(); }
  }

  if (authorized === null) return <main className="min-h-screen bg-[#f5f7f2] p-8">Checking administrator access…</main>;
  if (!authorized) return <main className="min-h-screen bg-[#f5f7f2] p-8">
    <div className="mx-auto max-w-xl rounded-2xl bg-white p-8"><h1 className="text-2xl font-bold">Administrator access required</h1>
      <p className="mt-3">{user ? "Your account does not have the administrator role." : "Please log in with an administrator account."}</p>
      <Link href={user ? "/" : "/login"} className="mt-5 inline-block font-semibold text-green-800 underline">{user ? "Return home" : "Go to login"}</Link>
    </div>
  </main>;

  return <main className="min-h-screen bg-[#f5f7f2] p-4 text-gray-800 sm:p-8">
    <div className="mx-auto max-w-6xl">
      <header className="mb-7 flex flex-wrap items-center justify-between gap-4">
        <div><Link href="/" className="text-sm font-semibold text-green-800">← SeniorAssist</Link><h1 className="mt-2 text-3xl font-bold">Admin area</h1>
          <p className="mt-1 text-sm text-gray-600">Manage requests, service information, announcements, and account roles.</p></div>
        <span className="rounded-full bg-white px-4 py-2 text-sm">{user?.email}</span>
      </header>
      <nav aria-label="Admin sections" className="mb-6 flex flex-wrap gap-2">
        {(["Requests", "Services", "Announcements", "Users"] as Section[]).map((item) => <button key={item} onClick={() => { setSection(item); setNotice(""); setError(""); }}
          className={`rounded-xl px-4 py-3 font-semibold ${section === item ? "bg-[#174d38] text-white" : "bg-white"}`}>{item}</button>)}
      </nav>
      {notice && <p role="status" className="mb-5 rounded-xl bg-green-50 p-4 text-green-900">{notice}</p>}
      {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-red-900">{error} <button onClick={() => void loadAll()} className="underline">Refresh</button></p>}
      <div className="mb-7 grid gap-4 sm:grid-cols-4">
        {[["Pending requests", requests.filter((item) => item.status === "pending").length], ["All requests", requests.length], ["Services", services.length], ["Published announcements", announcements.filter((item) => item.published).length]].map(([label, count]) =>
          <div key={label} className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-sm text-gray-600">{label}</p><p className="mt-2 text-3xl font-bold text-[#174d38]">{count}</p></div>)}
      </div>

      {section === "Requests" && <section>
        <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Assistance requests ({requests.length})</h2>
          <button className="text-sm font-semibold text-green-800 underline" onClick={() => void loadAll()}>Refresh</button></div>
        <div className="space-y-4">{requests.map((item) => <article key={item.id} className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div><h3 className="text-lg font-bold">{item.service_type}</h3><p className="text-sm text-gray-600">{item.full_name} · {item.contact_number || "No contact reference"}</p>
              <p className="mt-1 text-xs text-gray-500">{new Date(item.created_at).toLocaleString()} · {item.id}</p></div>
            <label className="text-sm font-semibold">Status<select className="ml-2 rounded-lg border p-2 font-normal" value={item.status}
              onChange={(event) => void updateStatus(item.id, event.target.value as RequestStatus)}>
              {requestStatuses.map((status) => <option key={status} value={status}>{statusLabel[status]}</option>)}
            </select></label>
          </div>
          {item.message && <p className="mt-4 whitespace-pre-wrap border-t pt-4 text-sm">{item.message}</p>}
        </article>)}</div>
        {requests.length === 0 && <p className="rounded-xl bg-white p-6">No requests have been submitted.</p>}
      </section>}

      {section === "Services" && <section>
        <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Services ({services.length})</h2>
          <button onClick={() => setServiceDraft({ ...blankService })} className="rounded-xl bg-[#174d38] px-4 py-3 font-semibold text-white">Add service</button></div>
        {serviceDraft && <form onSubmit={saveService} className="mb-6 grid gap-4 rounded-2xl bg-white p-5 shadow-sm sm:grid-cols-2">
          <h3 className="sm:col-span-2 text-lg font-bold">{serviceDraft.id ? "Edit service" : "New service"}</h3>
          <Field label="Title" value={serviceDraft.title} onChange={(value) => setServiceDraft({ ...serviceDraft, title: value })} required />
          <Field label="Category" value={serviceDraft.category} onChange={(value) => setServiceDraft({ ...serviceDraft, category: value })} required />
          <Field label="Icon" value={serviceDraft.icon} onChange={(value) => setServiceDraft({ ...serviceDraft, icon: value })} />
          <Field label="Responsible office" value={serviceDraft.office} onChange={(value) => setServiceDraft({ ...serviceDraft, office: value })} required />
          <Field label="Description" value={serviceDraft.description} onChange={(value) => setServiceDraft({ ...serviceDraft, description: value })} required wide />
          <TextArea label="Details (one per line)" value={serviceDraft.details.join("\n")} onChange={(value) => setServiceDraft({ ...serviceDraft, details: value.split("\n").map((line) => line.trim()) })} />
          <TextArea label="Requirements (one per line)" value={serviceDraft.requirements.join("\n")} onChange={(value) => setServiceDraft({ ...serviceDraft, requirements: value.split("\n").map((line) => line.trim()) })} />
          <div className="sm:col-span-2 flex gap-3"><button disabled={saving} className="rounded-xl bg-[#174d38] px-5 py-3 font-semibold text-white disabled:opacity-50">Save service</button>
            <button type="button" onClick={() => setServiceDraft(null)} className="rounded-xl border px-5 py-3">Cancel</button></div>
        </form>}
        <div className="space-y-3">{services.map((item) => <article key={item.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
          <div><h3 className="font-bold">{item.icon} {item.title}</h3><p className="text-sm text-gray-600">{item.category} · {item.description}</p></div>
          <div className="flex gap-3"><button onClick={() => setServiceDraft({ ...item })} className="font-semibold text-green-800 underline">Edit</button>
            <button onClick={() => void deleteService(item.id)} className="font-semibold text-red-700 underline">Delete</button></div>
        </article>)}</div>
      </section>}

      {section === "Announcements" && <section>
        <div className="mb-4 flex items-center justify-between"><h2 className="text-xl font-bold">Announcements ({announcements.length})</h2>
          <button onClick={() => setAnnouncementDraft({ ...blankAnnouncement })} className="rounded-xl bg-[#174d38] px-4 py-3 font-semibold text-white">Add announcement</button></div>
        {announcementDraft && <form onSubmit={saveAnnouncement} className="mb-6 space-y-4 rounded-2xl bg-white p-5 shadow-sm">
          <h3 className="text-lg font-bold">{announcementDraft.id ? "Edit announcement" : "New announcement"}</h3>
          <Field label="Title" value={announcementDraft.title} onChange={(value) => setAnnouncementDraft({ ...announcementDraft, title: value })} required />
          <TextArea label="Message" value={announcementDraft.body} onChange={(value) => setAnnouncementDraft({ ...announcementDraft, body: value })} required />
          <label className="flex items-center gap-2"><input type="checkbox" checked={announcementDraft.published} onChange={(event) => setAnnouncementDraft({ ...announcementDraft, published: event.target.checked })} />Publish now</label>
          <div className="flex gap-3"><button disabled={saving} className="rounded-xl bg-[#174d38] px-5 py-3 font-semibold text-white disabled:opacity-50">Save announcement</button>
            <button type="button" onClick={() => setAnnouncementDraft(null)} className="rounded-xl border px-5 py-3">Cancel</button></div>
        </form>}
        <div className="space-y-3">{announcements.map((item) => <article key={item.id} className="rounded-2xl bg-white p-5 shadow-sm">
          <div className="flex flex-wrap justify-between gap-4"><div><h3 className="font-bold">{item.title}</h3><span className="text-xs text-gray-500">{item.published ? "Published" : "Draft"}</span></div>
            <div className="flex gap-3"><button onClick={() => setAnnouncementDraft({ id: item.id, title: item.title, body: item.body, published: item.published })} className="font-semibold text-green-800 underline">Edit</button>
              <button onClick={() => void deleteAnnouncement(item.id)} className="font-semibold text-red-700 underline">Delete</button></div></div>
          <p className="mt-3 whitespace-pre-wrap text-sm">{item.body}</p>
        </article>)}</div>
      </section>}

      {section === "Users" && <section>
        <h2 className="mb-3 text-xl font-bold">Account roles ({profiles.length})</h2>
        <p className="mb-5 text-sm text-gray-600">New accounts start as users. Administrators can grant or remove administrator access for other accounts.</p>
        <div className="space-y-3">{profiles.map((profile) => <article key={profile.id} className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-white p-5 shadow-sm">
          <div><h3 className="font-bold">{profile.full_name || profile.email || profile.id}</h3><p className="text-sm text-gray-600">{profile.email}</p></div>
          <label className="text-sm font-semibold">Role<select className="ml-2 rounded-lg border p-2 font-normal" value={profile.role} disabled={profile.id === user?.id}
            onChange={(event) => void changeRole(profile.id, event.target.value as Role)}>
            <option value="user">User</option><option value="admin">Administrator</option>
          </select></label>
        </article>)}</div>
      </section>}
    </div>
  </main>;
}

function Field({ label, value, onChange, required = false, wide = false }: { label: string; value: string; onChange: (value: string) => void; required?: boolean; wide?: boolean }) {
  return <label className={`block text-sm font-semibold ${wide ? "sm:col-span-2" : ""}`}>{label}
    <input required={required} maxLength={200} className="mt-1 w-full rounded-lg border p-3 font-normal" value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}

function TextArea({ label, value, onChange, required = false }: { label: string; value: string; onChange: (value: string) => void; required?: boolean }) {
  return <label className="block text-sm font-semibold">{label}
    <textarea required={required} rows={5} maxLength={5000} className="mt-1 w-full rounded-lg border p-3 font-normal" value={value} onChange={(event) => onChange(event.target.value)} /></label>;
}
