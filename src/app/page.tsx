"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";
import type { Announcement, AssistanceRequest, Role, Service } from "@/lib/models";
import { statusLabel } from "@/lib/models";

const faqs = [
  { question: "How do I apply for a senior citizen ID?", answer: "Contact your local Office for Senior Citizens Affairs (OSCA) for its current form, requirements, and schedule." },
  { question: "Where can I ask about social pension?", answer: "Start with your local OSCA or social welfare office. They can explain current eligibility and procedures." },
  { question: "What documents should I bring?", answer: "Requirements vary by service. Ask the responsible office for its current official checklist." },
  { question: "Can I submit an assistance request here?", answer: "Signed-in users can submit a request to SeniorAssist. Its status appears in My Requests after staff review." },
];

type Tab = "Dashboard" | "Services" | "Saved Services" | "Announcements" | "FAQ" | "My Requests" | "About";
const tabs: Tab[] = ["Dashboard", "Services", "Saved Services", "Announcements", "FAQ", "My Requests", "About"];

export default function Home() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<Role | null>(null);
  const [tab, setTab] = useState<Tab>("Dashboard");
  const [services, setServices] = useState<Service[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [requests, setRequests] = useState<AssistanceRequest[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState<Service | null>(null);
  const [loading, setLoading] = useState(true);
  const [dataError, setDataError] = useState("");
  const [requestError, setRequestError] = useState("");
  const [feedback, setFeedback] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [serviceName, setServiceName] = useState("");
  const [message, setMessage] = useState("");
  const [faqSearch, setFaqSearch] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        setSaved(JSON.parse(localStorage.getItem("seniorassist-bookmarks") || "[]"));
      } catch {
        setSaved([]);
      }
    });
    void loadPublic();
    void supabase.auth.getUser().then(({ data }) => {
      setUser(data.user);
      setName(data.user?.user_metadata?.full_name || "");
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
      if (!session) {
        setRole(null);
        setRequests([]);
      }
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    const id = user?.id;
    if (!id) return;
    void supabase.from("profiles").select("role").eq("id", id).single().then(({ data }) => {
      setRole(data?.role === "admin" ? "admin" : "user");
    });
    void loadRequests(id);
  }, [user?.id]);

  async function loadPublic() {
    setLoading(true);
    const [serviceResult, announcementResult] = await Promise.all([
      supabase.from("services").select("id,icon,title,category,description,details,requirements,office").order("title"),
      supabase.from("announcements").select("id,title,body,published,created_at").eq("published", true).order("created_at", { ascending: false }),
    ]);
    if (serviceResult.error || announcementResult.error) {
      setDataError("Could not load current services and announcements. Check the Supabase setup and try again.");
    } else {
      setDataError("");
      setServices((serviceResult.data || []) as Service[]);
      setAnnouncements((announcementResult.data || []) as Announcement[]);
    }
    setLoading(false);
  }

  async function loadRequests(userId: string) {
    const { data, error } = await supabase.from("assistance_requests")
      .select("id,user_id,full_name,contact_number,service_type,message,status,created_at")
      .eq("user_id", userId)
      .order("created_at", { ascending: false });
    if (error) {
      setRequestError("Could not load your requests. Please try again.");
      return;
    }
    setRequestError("");
    setRequests((data || []) as AssistanceRequest[]);
  }

  function navigate(next: Tab) {
    setTab(next);
    setSelected(null);
    setShowForm(false);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function toggleSaved(id: string) {
    const next = saved.includes(id) ? saved.filter((value) => value !== id) : [...saved, id];
    setSaved(next);
    localStorage.setItem("seniorassist-bookmarks", JSON.stringify(next));
  }

  function openForm(service?: Service) {
    if (!user) {
      router.push("/login");
      return;
    }
    setServiceName(service?.title || services[0]?.title || "");
    setShowForm(true);
    setFeedback("");
  }

  async function submitRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || submitting || !name.trim() || !serviceName) return;
    setSubmitting(true);
    setFeedback("");
    const { error } = await supabase.from("assistance_requests").insert({
      user_id: user.id,
      full_name: name.trim(),
      contact_number: contact.trim() || null,
      service_type: serviceName,
      message: message.trim() || null,
      status: "pending",
    });
    setSubmitting(false);
    if (error) {
      setFeedback(`Submission failed: ${error.message}`);
      return;
    }
    setMessage("");
    setShowForm(false);
    setFeedback("Request submitted. You can track its status in My Requests.");
    await loadRequests(user.id);
  }

  const categories = useMemo(() => ["All", ...new Set(services.map((item) => item.category))], [services]);
  const visibleServices = services.filter((item) =>
    (category === "All" || item.category === category) &&
    (tab !== "Saved Services" || saved.includes(item.id)) &&
    `${item.title} ${item.description} ${item.category}`.toLowerCase().includes(search.toLowerCase())
  );
  const visibleFaqs = faqs.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(faqSearch.toLowerCase()));

  return (
    <main className="min-h-screen bg-[#f5f7f2] text-gray-800 md:flex">
      <aside className="hidden w-64 shrink-0 bg-[#174d38] p-5 text-white md:block">
        <Link href="/" className="mb-8 block text-2xl font-bold">🌿 SeniorAssist</Link>
        <nav aria-label="Main navigation" className="space-y-1">
          {tabs.map((item) => <button key={item} onClick={() => navigate(item)}
            className={`block w-full rounded-xl px-3 py-3 text-left text-sm font-medium ${tab === item ? "bg-white text-[#174d38]" : "hover:bg-white/10"}`}>{item}</button>)}
          {role === "admin" && <Link href="/admin" className="block rounded-xl px-3 py-3 text-sm font-medium hover:bg-white/10">Admin area</Link>}
        </nav>
      </aside>
      <div className="min-w-0 flex-1">
        <header className="border-b bg-white p-4 md:hidden">
          <div className="flex items-center justify-between">
            <strong className="text-lg text-[#174d38]">🌿 SeniorAssist</strong>
            <button className="rounded-lg border px-3 py-2" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}>Menu</button>
          </div>
          {menuOpen && <nav aria-label="Mobile navigation" className="mt-3 grid grid-cols-2 gap-2">
            {tabs.map((item) => <button key={item} onClick={() => navigate(item)} className="rounded-lg bg-green-50 p-3 text-left text-sm">{item}</button>)}
            {role === "admin" && <Link href="/admin" className="rounded-lg bg-green-50 p-3 text-sm">Admin area</Link>}
          </nav>}
        </header>
        <div className="mx-auto max-w-6xl p-4 sm:p-6 md:p-10">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div><p className="text-xs font-bold uppercase tracking-widest text-[#397354]">Senior citizen support portal</p>
              <h1 className="mt-2 text-3xl font-bold">{tab === "Dashboard" ? "Welcome to SeniorAssist" : tab}</h1></div>
            <div className="flex items-center gap-3 rounded-full bg-white px-4 py-3 text-sm shadow-sm">
              <span>{user?.user_metadata?.full_name || user?.email || "Guest"}</span>
              {user ? <button className="font-semibold text-red-700" onClick={() => void supabase.auth.signOut()}>Log out</button>
                : <Link href="/login" className="font-semibold text-blue-700">Log in</Link>}
            </div>
          </div>
          {dataError && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 text-red-800">{dataError} <button className="underline" onClick={() => void loadPublic()}>Retry</button></p>}
          {feedback && <p role="status" className="mb-5 rounded-xl bg-blue-50 p-4 text-blue-900">{feedback}</p>}

          {tab === "Dashboard" && <>
            <section className="rounded-3xl bg-[#1d6547] p-7 text-white">
              <h2 className="text-2xl font-bold">Find services and follow your requests</h2>
              <p className="mt-3 max-w-2xl">Browse current service information, submit a request, and see its latest review status in your account.</p>
              <button onClick={() => navigate("Services")} className="mt-6 rounded-xl bg-white px-5 py-3 font-bold text-[#174d38]">Explore services</button>
            </section>
            <div className="my-7 grid gap-4 sm:grid-cols-3">
              {[["Services", services.length], ["Announcements", announcements.length], ["My requests", requests.length]].map(([label, count]) =>
                <div key={label} className="rounded-2xl bg-white p-5 shadow-sm"><p className="text-sm text-gray-500">{label}</p><p className="mt-2 text-3xl font-bold">{count}</p></div>)}
            </div>
            <h2 className="mb-4 text-xl font-bold">Services</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{services.slice(0, 3).map((item) => <ServiceCard key={item.id} item={item} saved={saved.includes(item.id)} onSave={() => toggleSaved(item.id)} onOpen={() => { navigate("Services"); setSelected(item); }} />)}</div>
          </>}

          {(tab === "Services" || tab === "Saved Services") && (selected ?
            <section className="rounded-2xl bg-white p-6 shadow-sm">
              <button className="font-semibold text-green-800" onClick={() => setSelected(null)}>← Back to services</button>
              <h2 className="mt-6 text-3xl font-bold">{selected.icon} {selected.title}</h2>
              <p className="mt-2 text-gray-600">{selected.description}</p>
              <h3 className="mt-6 font-bold">What you can do</h3>
              <ul className="mt-2 list-inside list-disc space-y-2">{selected.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
              <h3 className="mt-6 font-bold">Common preparation checklist</h3>
              <ul className="mt-2 list-inside list-disc space-y-2">{selected.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}</ul>
              <p className="mt-6 rounded-xl bg-green-50 p-4"><strong>Where to ask:</strong> {selected.office}</p>
              <p className="mt-3 text-sm text-gray-600">Verify eligibility and current requirements with the responsible office.</p>
              <div className="mt-6 flex flex-wrap gap-3">
                <button className="rounded-xl border px-4 py-3" onClick={() => toggleSaved(selected.id)}>{saved.includes(selected.id) ? "★ Saved" : "☆ Save service"}</button>
                <button className="rounded-xl bg-[#1d6547] px-4 py-3 font-semibold text-white" onClick={() => openForm(selected)}>Submit a request</button>
              </div>
              {showForm && <RequestForm services={services} name={name} setName={setName} contact={contact} setContact={setContact} serviceName={serviceName} setServiceName={setServiceName} message={message} setMessage={setMessage} submitting={submitting} onSubmit={submitRequest} />}
            </section> :
            <section>
              <div className="mb-4 flex flex-wrap gap-2">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={`rounded-full px-4 py-2 text-sm ${category === item ? "bg-[#1d6547] text-white" : "bg-white"}`}>{item}</button>)}</div>
              <label className="mb-5 block"><span className="sr-only">Search services</span><input className="w-full rounded-xl border p-3" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search services" /></label>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{visibleServices.map((item) => <ServiceCard key={item.id} item={item} saved={saved.includes(item.id)} onSave={() => toggleSaved(item.id)} onOpen={() => setSelected(item)} />)}</div>
              {!loading && visibleServices.length === 0 && <p className="rounded-xl bg-white p-6">No services found.</p>}
            </section>)}

          {tab === "Announcements" && <section className="space-y-4">
            {announcements.map((item) => <article key={item.id} className="rounded-2xl bg-white p-6 shadow-sm">
              <time className="text-xs text-gray-500" dateTime={item.created_at}>{new Date(item.created_at).toLocaleDateString()}</time>
              <h2 className="mt-2 text-xl font-bold">{item.title}</h2><p className="mt-2 whitespace-pre-wrap">{item.body}</p>
            </article>)}
            {!loading && announcements.length === 0 && <p className="rounded-xl bg-white p-6">No announcements are published yet.</p>}
          </section>}

          {tab === "FAQ" && <section className="rounded-2xl bg-white p-6">
            <p className="mb-5 text-gray-600">General information only. Confirm current requirements with the responsible office.</p>
            <label><span className="sr-only">Search FAQs</span><input className="mb-5 w-full rounded-xl border p-3" value={faqSearch} onChange={(event) => setFaqSearch(event.target.value)} placeholder="Search FAQs" /></label>
            <div className="space-y-3">{visibleFaqs.map((item) => <details key={item.question} className="rounded-xl bg-gray-50 p-4">
              <summary className="cursor-pointer font-semibold">{item.question}</summary><p className="mt-3">{item.answer}</p>
            </details>)}</div>
          </section>}

          {tab === "My Requests" && <section>
            {!user ? <p className="rounded-xl bg-white p-6">Please <Link href="/login" className="font-semibold text-blue-700 underline">log in</Link> to submit and track your requests.</p> :
              <>
                <div className="mb-5 flex items-center justify-between gap-3"><p>Your requests and latest staff status are loaded from the database.</p>
                  <button className="rounded-xl bg-[#1d6547] px-4 py-3 font-semibold text-white" onClick={() => { setShowForm(!showForm); setServiceName(services[0]?.title || ""); }}>New request</button></div>
                {showForm && <RequestForm services={services} name={name} setName={setName} contact={contact} setContact={setContact} serviceName={serviceName} setServiceName={setServiceName} message={message} setMessage={setMessage} submitting={submitting} onSubmit={submitRequest} />}
                {requestError && <p role="alert" className="my-4 rounded-xl bg-red-50 p-4">{requestError} <button className="underline" onClick={() => void loadRequests(user.id)}>Retry</button></p>}
                <button className="mb-4 text-sm font-semibold text-green-800 underline" onClick={() => void loadRequests(user.id)}>Refresh statuses</button>
                <div className="space-y-4">{requests.map((item) => <article key={item.id} className="rounded-2xl bg-white p-5 shadow-sm">
                  <div className="flex flex-wrap justify-between gap-2"><h2 className="font-bold">{item.service_type}</h2><span className="rounded-full bg-green-50 px-3 py-1 text-sm font-semibold text-green-900">{statusLabel[item.status] || item.status}</span></div>
                  <p className="mt-1 text-xs text-gray-500">Request {item.id} · {new Date(item.created_at).toLocaleString()}</p>
                  {item.message && <p className="mt-3 whitespace-pre-wrap">{item.message}</p>}
                </article>)}</div>
                {!requestError && requests.length === 0 && <p className="rounded-xl bg-white p-6">You have no requests yet.</p>}
              </>}
          </section>}

          {tab === "About" && <section className="rounded-2xl bg-white p-6"><h2 className="text-xl font-bold">About SeniorAssist</h2><p className="mt-3">SeniorAssist helps people find senior citizen service information and track assistance requests. Information and eligibility must be verified with the responsible office.</p></section>}
          <footer className="mt-12 border-t py-6 text-center text-xs text-gray-500">SeniorAssist · Student project</footer>
        </div>
      </div>
    </main>
  );
}

function ServiceCard({ item, saved, onSave, onOpen }: { item: Service; saved: boolean; onSave: () => void; onOpen: () => void }) {
  return <article className="flex flex-col rounded-2xl bg-white p-5 shadow-sm">
    <div className="flex justify-between"><span className="text-3xl">{item.icon}</span><button onClick={onSave} aria-label={saved ? "Remove bookmark" : "Bookmark service"}>{saved ? "★" : "☆"}</button></div>
    <p className="mt-4 text-xs font-bold uppercase text-green-800">{item.category}</p><h3 className="mt-2 text-lg font-bold">{item.title}</h3>
    <p className="mt-2 flex-1 text-sm text-gray-600">{item.description}</p><button className="mt-5 self-start font-semibold text-green-800" onClick={onOpen}>View information →</button>
  </article>;
}

function RequestForm({ services, name, setName, contact, setContact, serviceName, setServiceName, message, setMessage, submitting, onSubmit }: {
  services: Service[]; name: string; setName: (value: string) => void; contact: string; setContact: (value: string) => void;
  serviceName: string; setServiceName: (value: string) => void; message: string; setMessage: (value: string) => void;
  submitting: boolean; onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  return <form onSubmit={onSubmit} className="my-5 space-y-4 rounded-2xl border border-green-100 bg-green-50 p-5">
    <h3 className="text-lg font-bold">Assistance request</h3>
    <label className="block text-sm font-semibold">Full name *<input required maxLength={100} className="mt-1 w-full rounded-lg border p-3 font-normal" value={name} onChange={(event) => setName(event.target.value)} /></label>
    <label className="block text-sm font-semibold">Contact reference<input maxLength={100} className="mt-1 w-full rounded-lg border p-3 font-normal" value={contact} onChange={(event) => setContact(event.target.value)} /></label>
    <label className="block text-sm font-semibold">Service *<select required className="mt-1 w-full rounded-lg border p-3 font-normal" value={serviceName} onChange={(event) => setServiceName(event.target.value)}>
      {services.map((item) => <option key={item.id} value={item.title}>{item.title}</option>)}
    </select></label>
    <label className="block text-sm font-semibold">Details<textarea maxLength={1000} rows={4} className="mt-1 w-full rounded-lg border p-3 font-normal" value={message} onChange={(event) => setMessage(event.target.value)} /></label>
    <p className="text-xs text-gray-600">Use test information until the organization has approved this system for real requests.</p>
    <button disabled={submitting || services.length === 0} className="rounded-xl bg-[#1d6547] px-5 py-3 font-semibold text-white disabled:opacity-50">{submitting ? "Submitting..." : "Submit request"}</button>
  </form>;
}
