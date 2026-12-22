"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useDonationData from "@/hooks/useDonationData";
import { statusOptions } from "@/lib/donation-display";
import ListSkeleton from "@/components/ui/ListSkeleton";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";

import DonationRows from "./DonationRows";

export default function DonationTable({ mode, preview }) {
  const assigned = mode === "assigned";
  const statuses = assigned ? statusOptions.filter(([value]) => value !== "pending") : statusOptions;
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const router = useRouter();
  const query = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) query.set("status", status);
  const { data, error, loading, refresh } = useDonationData("/" + mode + "?" + query, undefined, { keepPreviousOnChange: true });

  function onChange(notice, nextStatus) {
    setMessage(notice);
    const leavesPage = nextStatus === null || Boolean(status && status !== nextStatus);
    if (leavesPage && page > 1 && data?.requests.length === 1) setPage((current) => current - 1);
    refresh();
    router.refresh();
  }

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="request-status-filter" className="auth-label">Filter by status</label>
          <select id="request-status-filter" className="select auth-control" value={status}
            onChange={(event) => { setStatus(event.target.value); setPage(1); setMessage(""); }}>
            <option value="">All statuses</option>
            {statuses.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
        </div>
        {assigned && <Link className="btn btn-outline" href="/blood-donation-requests?view=active#requests">Browse Pending Requests</Link>}
        {mode === "mine" && <Link className="btn btn-primary" href="/dashboard/create-donation-request">Create Donation Request</Link>}
      </div>
      {message && <p role="status" className="rounded-box border border-base-300 bg-base-200 p-3">{message}</p>}
      {loading && !data && <ListSkeleton className="dashboard-requests" label="Loading requests" />}
      {loading && data && <p className="result-progress" role="status">Updating requests</p>}
      {error && <div role="alert" className="space-y-2"><p className="auth-error">{error}</p><Button variant="outline" onClick={refresh}>Retry</Button></div>}
      {data && (
        <div className="result-region space-y-4" data-updating={loading}>
          {data.requests.length === 0 ? (
            <EmptyState title={assigned && !status ? "No accepted requests yet" : "No matching requests"}
              description={assigned && !status ? "Requests you accept will appear here with their current status." : "Requests that match this filter will appear here."} />
          ) : (
            <div inert={loading}>
              <DonationRows key={data.pagination.page + ":" + data.requests.map(({ id }) => id).join(",")}
                requests={data.requests} onChange={onChange} manage={mode === "manage"} preview={preview} />
            </div>
          )}
          {(page > 1 || data.pagination.totalPages > 1) && (
            <nav className="flex flex-wrap items-center gap-3" aria-label="Management pagination">
              <Button variant="outline" disabled={loading || page === 1} onClick={() => setPage((current) => current - 1)}>Previous</Button>
              <span>Page {data.pagination.page ?? page} of {Math.max(1, data.pagination.totalPages)}</span>
              <Button variant="outline" disabled={loading || page >= Math.min(10000, data.pagination.totalPages)}
                onClick={() => setPage((current) => current + 1)}>Next</Button>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}
