"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { MessageSquareText, RefreshCw } from "lucide-react";
import { useAdminRequests } from "@/lib/adminData";
import { requestStatuses, statusLabel, type RequestStatus } from "@/lib/models";
import { formatShortDateTime, shortReference } from "@/lib/format";
import { Alert, Button, StatusBadge, TextField } from "@/components/ui";
import { AdminPageHeader, TableFrame, td, th } from "@/components/admin/AdminPageHeader";

type Filter = RequestStatus | "all";

function readFilter(): Filter {
  const value = new URLSearchParams(window.location.search).get("status");
  return (requestStatuses as readonly string[]).includes(value ?? "") ? (value as RequestStatus) : "all";
}

export default function AdminRequestsPage() {
  const requests = useAdminRequests();
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");
  const [oldestFirst, setOldestFirst] = useState(false);

  // The status tab lives in the address (?status=pending) so Back and links from the overview work.
  useEffect(() => {
    queueMicrotask(() => setFilter(readFilter()));
    const onBack = () => setFilter(readFilter());
    window.addEventListener("popstate", onBack);
    return () => window.removeEventListener("popstate", onBack);
  }, []);

  function choose(next: Filter) {
    setFilter(next);
    window.history.pushState(null, "", next === "all" ? "/admin/requests" : `/admin/requests?status=${next}`);
  }

  const counts = useMemo(() => {
    const result: Record<Filter, number> = { all: requests.data.length, pending: 0, in_review: 0, approved: 0, completed: 0, declined: 0 };
    for (const item of requests.data) result[item.status] += 1;
    return result;
  }, [requests.data]);

  const query = search.trim().toLowerCase();
  const visible = requests.data
    .filter((item) => filter === "all" || item.status === filter)
    .filter((item) => !query || `${item.full_name} ${item.service_type} ${item.contact_number ?? ""} ${shortReference(item.id)}`.toLowerCase().includes(query))
    .sort((a, b) => (oldestFirst ? a.created_at.localeCompare(b.created_at) : b.created_at.localeCompare(a.created_at)));

  const tabs: Filter[] = ["all", ...requestStatuses];

  return (
    <>
      <AdminPageHeader title="Requests" description="Open a request to read it, reply to the senior, and change its status."
        action={<Button variant="secondary" onClick={requests.reload} icon={<RefreshCw aria-hidden className="size-5" />}>Refresh</Button>} />

      <div role="group" aria-label="Show requests by status" className="mb-5 flex flex-wrap gap-2">
        {tabs.map((tab) => (
          <button key={tab} type="button" onClick={() => choose(tab)} aria-pressed={filter === tab}
            className={`inline-flex min-h-12 items-center gap-2 rounded-xl px-4 font-semibold transition-colors ${filter === tab ? "bg-primary text-white" : "bg-surface text-ink ring-1 ring-line hover:bg-primary-tint"}`}>
            {tab === "all" ? "All" : statusLabel[tab]}
            <span className={`rounded-full px-2 py-0.5 text-sm ${filter === tab ? "bg-white/20" : "bg-surface-tint"}`}>{counts[tab]}</span>
          </button>
        ))}
      </div>

      <div className="mb-5 flex flex-wrap items-end gap-4">
        <div className="min-w-0 flex-1 basis-72">
          <TextField label="Search" type="search" value={search} onChange={(event) => setSearch(event.target.value)}
            placeholder="Name, service, phone or reference (SA-…)" />
        </div>
        <label className="flex min-h-14 items-center gap-3 font-semibold">
          <input type="checkbox" className="size-5 accent-primary" checked={oldestFirst} onChange={(event) => setOldestFirst(event.target.checked)} />
          Oldest first
        </label>
      </div>

      {requests.error ? (
        <Alert tone="error" title="Could not load requests." action={<Button variant="secondary" onClick={requests.reload}>Try again</Button>} />
      ) : (
        <>
          <p role="status" className="mb-3 text-ink-muted">
            {requests.loading ? "Loading…" : `${visible.length} ${visible.length === 1 ? "request" : "requests"}`}
          </p>
          <TableFrame>
            <table className="w-full min-w-[52rem] border-collapse">
              <thead>
                <tr>
                  <th scope="col" className={th}>Sent</th>
                  <th scope="col" className={th}>Reference</th>
                  <th scope="col" className={th}>Name</th>
                  <th scope="col" className={th}>Service</th>
                  <th scope="col" className={th}>Phone</th>
                  <th scope="col" className={th}>Reply</th>
                  <th scope="col" className={th}>Status</th>
                </tr>
              </thead>
              <tbody>
                {visible.map((item) => {
                  const href = `/admin/requests/${encodeURIComponent(String(item.id))}`;
                  return (
                    <tr key={item.id} className="hover:bg-primary-tint/60">
                      <td className={`${td} whitespace-nowrap`}>{formatShortDateTime(item.created_at)}</td>
                      <td className={`${td} whitespace-nowrap`}>
                        <Link href={href} className="inline-flex min-h-12 items-center font-bold text-primary underline underline-offset-4">{shortReference(item.id)}</Link>
                      </td>
                      <td className={td}>{item.full_name}</td>
                      <td className={td}>{item.service_type}</td>
                      <td className={`${td} whitespace-nowrap`}>{item.contact_number || <span className="text-ink-muted">—</span>}</td>
                      <td className={`${td} whitespace-nowrap`}>
                        {item.staff_reply?.trim()
                          ? <span className="inline-flex items-center gap-1.5 font-semibold text-primary"><MessageSquareText aria-hidden className="size-4" />Replied</span>
                          : <span className="text-ink-muted">—</span>}
                      </td>
                      <td className={td}><StatusBadge status={item.status} className="whitespace-nowrap text-sm" /></td>
                    </tr>
                  );
                })}
                {!requests.loading && visible.length === 0 && (
                  <tr><td colSpan={7} className={`${td} py-8 text-center text-lg text-ink-muted`}>No requests match.</td></tr>
                )}
              </tbody>
            </table>
          </TableFrame>
        </>
      )}
    </>
  );
}
