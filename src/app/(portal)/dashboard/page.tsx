"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ArrowRight, Building2, Menu, RefreshCw, Star, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Announcement, AssistanceRequest, Service } from "@/lib/models";
import { useSession } from "@/lib/useSession";
import { formatLongDate, formatLongDateTime, shortReference } from "@/lib/format";
import {
  Alert, Button, Card, EmptyState, PageHeader, SelectField, StatusBadge, TextAreaField, TextField, TextSizeControl, buttonClass,
} from "@/components/ui";

const faqs = [
  { question: "How do I apply for a senior citizen ID?", answer: "Contact your local Office for Senior Citizens Affairs (OSCA) for its current form, requirements, and schedule." },
  { question: "Where can I ask about social pension?", answer: "Start with your local OSCA or social welfare office. They can explain current eligibility and procedures." },
  { question: "What documents should I bring?", answer: "Requirements vary by service. Ask the responsible office for its current official checklist." },
  { question: "Can I submit an assistance request here?", answer: "Signed-in users can submit a request to SeniorAssist. Its status appears in My Requests after staff review." },
];

type Tab = "Dashboard" | "Services" | "Saved Services" | "Announcements" | "FAQ" | "My Requests" | "About";
const tabs: Tab[] = ["Dashboard", "Services", "Saved Services", "Announcements", "FAQ", "My Requests", "About"];
const tabTitle: Record<Tab, string> = {
  Dashboard: "Welcome to SeniorAssist",
  Services: "Services",
  "Saved Services": "Saved services",
  Announcements: "Announcements",
  FAQ: "Questions and answers",
  "My Requests": "My requests",
  About: "About SeniorAssist",
};

/** Lets other pages link straight to a tab, e.g. /dashboard?tab=services&category=Health */
const tabFromParam: Record<string, Tab> = {
  services: "Services",
  saved: "Saved Services",
  announcements: "Announcements",
  faq: "FAQ",
  requests: "My Requests",
  about: "About",
};

type Feedback = { tone: "success" | "error"; text: string } | null;

export default function DashboardPage() {
  const router = useRouter();
  const { user, role, signOut } = useSession();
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
  const [feedback, setFeedback] = useState<Feedback>(null);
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
      const params = new URLSearchParams(window.location.search);
      const linkedTab = tabFromParam[params.get("tab") ?? ""];
      if (linkedTab) setTab(linkedTab);
      const linkedCategory = params.get("category");
      if (linkedCategory) setCategory(linkedCategory);
    });
    void loadPublic();
  }, []);

  useEffect(() => {
    const id = user?.id;
    if (!id) return;
    void loadRequests(id);
  }, [user?.id]);

  async function loadPublic() {
    setLoading(true);
    const [serviceResult, announcementResult] = await Promise.all([
      supabase.from("services").select("id,icon,title,category,description,details,requirements,office").order("title"),
      supabase.from("announcements").select("id,title,body,published,created_at").eq("published", true).order("created_at", { ascending: false }),
    ]);
    if (serviceResult.error || announcementResult.error) {
      setDataError("We could not load the services and announcements right now.");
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
      setRequestError("We could not load your requests right now.");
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
    if (!name) setName(user.user_metadata?.full_name || "");
    setServiceName(service?.title || services[0]?.title || "");
    setShowForm(true);
    setFeedback(null);
  }

  async function submitRequest(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!user || submitting || !name.trim() || !serviceName) return;
    setSubmitting(true);
    setFeedback(null);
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
      setFeedback({ tone: "error", text: `Your request was not sent. ${error.message}` });
      return;
    }
    setMessage("");
    setShowForm(false);
    setFeedback({ tone: "success", text: "Your request was sent. You can follow its progress in My requests." });
    await loadRequests(user.id);
  }

  const myRequests = user ? requests : [];
  const categories = useMemo(() => ["All", ...new Set(services.map((item) => item.category))], [services]);
  const visibleServices = services.filter((item) =>
    (category === "All" || item.category === category) &&
    (tab !== "Saved Services" || saved.includes(item.id)) &&
    `${item.title} ${item.description} ${item.category}`.toLowerCase().includes(search.toLowerCase())
  );
  const visibleFaqs = faqs.filter((item) => `${item.question} ${item.answer}`.toLowerCase().includes(faqSearch.toLowerCase()));
  const displayName = user?.user_metadata?.full_name || user?.email || "Guest";

  const navItem = (item: Tab) => {
    const active = tab === item;
    return (
      <button key={item} onClick={() => navigate(item)} aria-current={active ? "page" : undefined}
        className={`flex min-h-12 w-full items-center rounded-xl px-4 text-left text-lg transition-colors ${active ? "bg-surface font-bold text-primary-strong" : "font-medium text-white hover:bg-chrome-strong"}`}>
        {item === "Saved Services" ? "Saved services" : item === "My Requests" ? "My requests" : item}
      </button>
    );
  };

  const requestForm = showForm && (
    <RequestForm services={services} name={name} setName={setName} contact={contact} setContact={setContact}
      serviceName={serviceName} setServiceName={setServiceName} message={message} setMessage={setMessage}
      submitting={submitting} onSubmit={submitRequest} onCancel={() => setShowForm(false)} />
  );

  return (
    <main className="min-h-screen bg-bg text-ink md:flex">
      <aside className="hidden w-72 shrink-0 bg-chrome p-5 text-white md:block">
        <Link href="/" className="mb-8 block font-display text-2xl font-semibold text-white">SeniorAssist</Link>
        <nav aria-label="Main navigation" className="space-y-1">
          {tabs.map(navItem)}
          {role === "admin" && <Link href="/admin" className="flex min-h-12 items-center rounded-xl px-4 text-lg font-medium text-white hover:bg-chrome-strong">Admin area</Link>}
        </nav>
      </aside>

      <div className="min-w-0 flex-1">
        <header className="bg-chrome p-4 text-white md:hidden">
          <div className="flex items-center justify-between gap-3">
            <strong className="font-display text-xl font-semibold">SeniorAssist</strong>
            <button className="inline-flex min-h-12 items-center gap-2 rounded-xl border-2 border-white/70 px-4 text-lg font-semibold" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}>
              {menuOpen ? <X aria-hidden className="size-5" /> : <Menu aria-hidden className="size-5" />}
              {menuOpen ? "Close" : "Menu"}
            </button>
          </div>
          {menuOpen && <nav aria-label="Mobile navigation" className="mt-4 space-y-1">
            {tabs.map(navItem)}
            {role === "admin" && <Link href="/admin" className="flex min-h-12 items-center rounded-xl px-4 text-lg font-medium text-white hover:bg-chrome-strong">Admin area</Link>}
          </nav>}
        </header>

        <div className="mx-auto max-w-6xl p-4 sm:p-6 md:p-10">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-surface px-5 py-3 shadow-sm ring-1 ring-line">
            <TextSizeControl />
            <div className="flex flex-wrap items-center gap-3 text-lg">
              <span className="font-semibold">{displayName}</span>
              {user
                ? <Button variant="secondary" onClick={() => void signOut()}>Log out</Button>
                : <Link href="/login" className={buttonClass("primary")}>Log in</Link>}
            </div>
          </div>

          <PageHeader title={tabTitle[tab]} />

          {dataError && <Alert tone="error" className="mb-6" title={dataError}
            action={<Button variant="secondary" onClick={() => void loadPublic()} icon={<RefreshCw aria-hidden className="size-5" />}>Try again</Button>} />}
          {feedback && <Alert tone={feedback.tone} className="mb-6">{feedback.text}</Alert>}

          {tab === "Dashboard" && <>
            <section className="relative overflow-hidden rounded-3xl bg-primary p-8 text-white sm:p-10">
              <div aria-hidden className="absolute -right-20 -top-24 size-72 rounded-full bg-primary-strong" />
              <div aria-hidden className="relative mb-5 h-1.5 w-20 rounded-full bg-accent" />
              <h2 className="relative max-w-2xl font-display text-3xl font-semibold sm:text-4xl">Find services and follow your requests</h2>
              <p className="relative mt-4 max-w-2xl text-xl">Read about services for senior citizens, ask for help, and see how your request is going.</p>
              <Button variant="onDark" size="lg" className="relative mt-7" onClick={() => navigate("Services")}
                icon={<ArrowRight aria-hidden className="size-6" />}>Find a service</Button>
            </section>
            <div className="my-8 grid gap-4 sm:grid-cols-3">
              {([["Services", services.length, "Services"], ["Announcements", announcements.length, "Announcements"], ["My requests", myRequests.length, "My Requests"]] as const).map(([label, count, target]) =>
                <button key={label} onClick={() => navigate(target)} className="rounded-2xl bg-surface p-6 text-left shadow-sm ring-1 ring-line transition-colors hover:bg-primary-tint">
                  <span className="block text-lg text-ink-muted">{label}</span>
                  <span className="mt-1 block font-display text-4xl font-semibold text-primary">{count}</span>
                </button>)}
            </div>
            <h2 className="mb-4 font-display text-2xl font-semibold">Services</h2>
            <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-5">{services.slice(0, 3).map((item) =>
              <ServiceCard key={item.id} item={item} saved={saved.includes(item.id)} onSave={() => toggleSaved(item.id)} onOpen={() => { navigate("Services"); setSelected(item); }} />)}</div>
          </>}

          {(tab === "Services" || tab === "Saved Services") && (selected ?
            <Card className="p-6 sm:p-8">
              <Button variant="quiet" onClick={() => setSelected(null)} icon={<ArrowLeft aria-hidden className="size-5" />}>Back to services</Button>
              <h2 className="mt-6 font-display text-3xl font-semibold"><span aria-hidden>{selected.icon}</span> {selected.title}</h2>
              <p className="mt-3 max-w-prose text-lg text-ink-muted">{selected.description}</p>
              <h3 className="mt-8 font-display text-2xl font-semibold">What this service offers</h3>
              <ul className="mt-3 list-inside list-disc space-y-2 text-lg">{selected.details.map((detail) => <li key={detail}>{detail}</li>)}</ul>
              <h3 className="mt-8 font-display text-2xl font-semibold">What to bring</h3>
              <ul className="mt-3 list-inside list-disc space-y-2 text-lg">{selected.requirements.map((requirement) => <li key={requirement}>{requirement}</li>)}</ul>
              <div className="mt-8 flex gap-3 rounded-2xl bg-primary-tint p-5 text-lg text-primary-strong">
                <Building2 aria-hidden className="mt-1 size-6 shrink-0" />
                <p><strong>Where to ask:</strong> {selected.office}</p>
              </div>
              <p className="mt-4 text-base text-ink-muted">Please check eligibility and current requirements with the office.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button size="lg" onClick={() => openForm(selected)}>Ask for help with this</Button>
                <SaveButton saved={saved.includes(selected.id)} onClick={() => toggleSaved(selected.id)} />
              </div>
              {requestForm}
            </Card> :
            <section>
              <div className="mb-5 flex flex-wrap gap-2" role="group" aria-label="Filter by category">
                {categories.map((item) => <button key={item} onClick={() => setCategory(item)} aria-pressed={category === item}
                  className={`min-h-12 rounded-full border-2 px-5 text-lg transition-colors ${category === item ? "border-primary bg-primary font-bold text-white" : "border-line-strong bg-surface font-medium text-ink hover:bg-primary-tint"}`}>{item}</button>)}
              </div>
              <div className="mb-6">
                <TextField label="Search services" type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="For example: pension, medicine, ID" />
              </div>
              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,17rem),1fr))] gap-5">{visibleServices.map((item) =>
                <ServiceCard key={item.id} item={item} saved={saved.includes(item.id)} onSave={() => toggleSaved(item.id)} onOpen={() => setSelected(item)} />)}</div>
              {!loading && visibleServices.length === 0 && (tab === "Saved Services" && !search && category === "All"
                ? <EmptyState icon={<Star aria-hidden className="size-8" />} title="No saved services yet"
                    action={<Button onClick={() => navigate("Services")}>Find a service</Button>}>Press “Save” on a service to keep it here.</EmptyState>
                : <EmptyState title="No services found">Try another word, or choose “All”.</EmptyState>)}
            </section>)}

          {tab === "Announcements" && <section className="space-y-5">
            {announcements.map((item) => <Card key={item.id} className="p-6 sm:p-8">
              <time className="text-base text-ink-muted" dateTime={item.created_at}>{formatLongDate(item.created_at)}</time>
              <h2 className="mt-2 font-display text-2xl font-semibold">{item.title}</h2>
              <p className="mt-3 max-w-prose whitespace-pre-wrap text-lg">{item.body}</p>
            </Card>)}
            {!loading && announcements.length === 0 && <EmptyState title="No announcements yet">New announcements from the office will appear here.</EmptyState>}
          </section>}

          {tab === "FAQ" && <Card className="p-6 sm:p-8">
            <p className="mb-6 text-lg text-ink-muted">General information only. Please check current requirements with the office.</p>
            <div className="mb-6"><TextField label="Search questions" type="search" value={faqSearch} onChange={(event) => setFaqSearch(event.target.value)} /></div>
            <div className="space-y-3">{visibleFaqs.map((item) => <details key={item.question} className="group rounded-2xl bg-surface-tint">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-lg font-semibold">
                {item.question}
                <span aria-hidden className="text-2xl text-primary group-open:hidden">+</span>
                <span aria-hidden className="hidden text-2xl text-primary group-open:inline">−</span>
              </summary>
              <p className="px-5 pb-5 text-lg">{item.answer}</p>
            </details>)}</div>
          </Card>}

          {tab === "My Requests" && <section>
            {!user ? <EmptyState title="Please log in to see your requests"
                action={<Link href="/login" className={buttonClass("primary")}>Log in</Link>}>After you log in, you can ask for help and follow your requests here.</EmptyState> :
              <>
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <p className="text-lg text-ink-muted">Your requests and their latest status.</p>
                  <div className="flex flex-wrap gap-3">
                    <Button variant="secondary" onClick={() => void loadRequests(user.id)} icon={<RefreshCw aria-hidden className="size-5" />}>Refresh</Button>
                    <Button onClick={() => (showForm ? setShowForm(false) : openForm())}>{showForm ? "Close form" : "New request"}</Button>
                  </div>
                </div>
                {requestForm}
                {requestError && <Alert tone="error" className="my-5" title={requestError}
                  action={<Button variant="secondary" onClick={() => void loadRequests(user.id)}>Try again</Button>} />}
                <div className="space-y-4">{myRequests.map((item) => <Card key={item.id}>
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <h2 className="font-display text-2xl font-semibold">{item.service_type}</h2>
                    <StatusBadge status={item.status} />
                  </div>
                  <p className="mt-2 text-base text-ink-muted">Sent {formatLongDateTime(item.created_at)} · Reference {shortReference(item.id)}</p>
                  {item.message && <p className="mt-4 max-w-prose whitespace-pre-wrap text-lg">{item.message}</p>}
                </Card>)}</div>
                {!requestError && myRequests.length === 0 && !showForm && <EmptyState title="You have no requests yet"
                  action={<Button onClick={() => navigate("Services")}>Find a service</Button>}>Choose a service, then press “Ask for help with this”.</EmptyState>}
              </>}
          </section>}

          {tab === "About" && <Card className="p-6 sm:p-8">
            <p className="max-w-prose text-lg">SeniorAssist helps senior citizens and their families find service information and follow their assistance requests. Please check information and eligibility with the office responsible for each service.</p>
          </Card>}

          <footer className="mt-14 border-t border-line py-6 text-center text-base text-ink-muted">SeniorAssist · Student project</footer>
        </div>
      </div>
    </main>
  );
}

function SaveButton({ saved, onClick }: { saved: boolean; onClick: () => void }) {
  return (
    <Button variant="secondary" onClick={onClick} aria-pressed={saved}
      icon={<Star aria-hidden className={`size-5 ${saved ? "fill-accent text-accent-strong" : ""}`} />}>
      {saved ? "Saved" : "Save"}
    </Button>
  );
}

function ServiceCard({ item, saved, onSave, onOpen }: { item: Service; saved: boolean; onSave: () => void; onOpen: () => void }) {
  return <article className="flex flex-col rounded-2xl bg-surface p-6 shadow-sm ring-1 ring-line">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <span aria-hidden className="flex size-14 items-center justify-center rounded-2xl bg-primary-tint text-3xl">{item.icon}</span>
      <SaveButton saved={saved} onClick={onSave} />
    </div>
    <p className="mt-5 text-base font-semibold text-primary">{item.category}</p>
    <h3 className="mt-1 font-display text-2xl font-semibold">{item.title}</h3>
    <p className="mt-2 flex-1 text-lg text-ink-muted">{item.description}</p>
    <Button className="mt-6 self-start" onClick={onOpen} icon={<ArrowRight aria-hidden className="size-5" />}>Read more</Button>
  </article>;
}

function RequestForm({ services, name, setName, contact, setContact, serviceName, setServiceName, message, setMessage, submitting, onSubmit, onCancel }: {
  services: Service[]; name: string; setName: (value: string) => void; contact: string; setContact: (value: string) => void;
  serviceName: string; setServiceName: (value: string) => void; message: string; setMessage: (value: string) => void;
  submitting: boolean; onSubmit: (event: React.FormEvent<HTMLFormElement>) => void; onCancel: () => void;
}) {
  return <form onSubmit={onSubmit} className="my-6 space-y-5 rounded-2xl bg-primary-tint p-6 sm:p-8">
    <h3 className="font-display text-2xl font-semibold text-ink">Ask for help</h3>
    <TextField label="Your full name" required maxLength={100} autoComplete="name" value={name} onChange={(event) => setName(event.target.value)} />
    <TextField label="Phone number" optional hint="So the office can call you back." type="tel" inputMode="tel" autoComplete="tel" maxLength={100}
      value={contact} onChange={(event) => setContact(event.target.value)} />
    <SelectField label="Which service do you need?" required value={serviceName} onChange={(event) => setServiceName(event.target.value)}>
      {services.map((item) => <option key={item.id} value={item.title}>{item.title}</option>)}
    </SelectField>
    <TextAreaField label="Tell us more" optional hint="For example: what you need, and the best time to reach you." maxLength={1000}
      value={message} onChange={(event) => setMessage(event.target.value)} />
    <p className="text-base text-ink-muted">Please use test information until the office has approved this system for real requests.</p>
    <div className="flex flex-wrap gap-3">
      <Button type="submit" size="lg" disabled={submitting || services.length === 0}>{submitting ? "Sending…" : "Send request"}</Button>
      <Button variant="secondary" size="lg" onClick={onCancel}>Cancel</Button>
    </div>
  </form>;
}
