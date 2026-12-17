"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useDonationData from "@/hooks/useDonationData";
import { formatDonationDate, statusOptions } from "@/lib/donation-display";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import EmptyState from "@/components/ui/EmptyState";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import DonationActions from "./DonationActions";

export default function DonationTable({ mode }) {
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [message, setMessage] = useState("");
  const router = useRouter();
  const query = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) query.set("status", status);
  const { data, error, loading, refresh } = useDonationData("/" + mode + "?" + query);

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
            {statusOptions.map(([value, label]) => <option value={value} key={value}>{label}</option>)}
          </select>
        </div>
        {mode === "mine" && <Link className="btn btn-primary" href="/dashboard/create-donation-request">Create Donation Request</Link>}
      </div>
      {message && <p role="status" className="rounded-box border border-base-300 bg-base-200 p-3">{message}</p>}
      {loading && <LoadingSpinner label="Loading requests" />}
      {error && <div role="alert" className="space-y-2"><p className="auth-error">{error}</p><Button variant="outline" onClick={refresh}>Retry</Button></div>}
      {data && (
        <>
          {data.requests.length === 0 ? (
            <EmptyState title="No matching requests" description="Requests that match this filter will appear here." />
          ) : (
            <div className="max-w-full overflow-x-auto rounded-box border border-base-300 bg-base-200" tabIndex={0}
              role="region" aria-label="Scrollable donation request table">
              <table className="table min-w-[55rem]">
                <caption className="sr-only">Donation requests</caption>
                <thead><tr>
                  {["Recipient", "District and upazila", "Date and Dhaka time", "Blood group", "Status", "Donor", "Actions"]
                    .map((column) => <th scope="col" key={column}>{column}</th>)}
                </tr></thead>
                <tbody>
                  {data.requests.map((row) => (
                    <tr key={row.id}>
                      <th scope="row" className="break-words whitespace-normal">{row.recipientName}</th>
                      <td>{row.district}, {row.upazila}</td>
                      <td>{formatDonationDate(row.donationDate)} · {row.donationTime}</td>
                      <td>{row.bloodGroup}</td>
                      <td><StatusBadge status={row.status} /></td>
                      <td>{row.donor ? <><b>{row.donor.name}</b><br /><span className="break-all">{row.donor.email}</span></> : "—"}</td>
                      <td><DonationActions row={row} onChange={onChange} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          {(page > 1 || data.pagination.totalPages > 1) && (
            <nav className="flex flex-wrap items-center gap-3" aria-label="Management pagination">
              <Button variant="outline" disabled={page === 1} onClick={() => setPage((current) => current - 1)}>Previous</Button>
              <span>Page {page} of {Math.max(1, data.pagination.totalPages)}</span>
              <Button variant="outline" disabled={page >= Math.min(10000, data.pagination.totalPages)}
                onClick={() => setPage((current) => current + 1)}>Next</Button>
            </nav>
          )}
        </>
      )}
    </div>
  );
}
