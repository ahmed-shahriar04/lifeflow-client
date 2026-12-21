"use client";

import { useId, useRef, useState } from "react";
import UserAvatar from "@/components/auth/UserAvatar";
import StatusBadge from "@/components/ui/StatusBadge";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import DonationDialog from "@/components/donations/DonationDialog";
import DashboardLoading from "../DashboardLoading";
import useDonationData from "@/hooks/useDonationData";
import ApplicationSummary, { ApplicationStatus } from "./ApplicationSummary";
import { applicationChange, availabilityOptions, formatDate, statusLabels, volunteerRequest } from "./applications";

function ApplicationDetails({ application }) {
  const dialog = useRef(null);
  const title = useId();

  return <>
    <Button variant="outline" onClick={() => dialog.current.showModal()}>View Application</Button>
    <dialog className="modal" ref={dialog} aria-labelledby={title}>
      <div className="modal-box application-modal">
        <header className="application-modal-heading">
          <UserAvatar image={application.applicant?.image} name={application.applicant?.name ?? "Volunteer"} size={48} />
          <div className="min-w-0">
            <h2 id={title}>Volunteer application</h2>
            {application.applicant?.name && <p className="wrap-anywhere">{application.applicant.name}</p>}
          </div>
          <ApplicationStatus status={application.status} />
        </header>
        <div className="application-modal-body"><ApplicationSummary application={application} /></div>
        <form method="dialog" className="application-modal-footer"><Button type="submit" variant="outline">Close</Button></form>
      </div>
    </dialog>
  </>;
}

export default function AdminApplications() {
  const [status, setStatus] = useState("");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const query = new URLSearchParams({ page: String(page) });
  if (status) query.set("status", status);
  if (search) query.set("search", search);
  const { data, loading, error, refresh } = useDonationData("?" + query, volunteerRequest);

  async function review(application, action, fields) {
    await volunteerRequest("/" + application.id + "/" + action, {
      method: "PATCH", body: action === "reject" ? { reason: String(fields.get("reason")).trim() } : {},
    });
    setNotice(action === "approve" ? "Application approved. The applicant can now access the volunteer workspace."
      : "Application rejected. The applicant’s account status was preserved.");
    if (status === "pending" && page > 1 && data.applications.length === 1) setPage(page - 1);
    refresh();
    window.dispatchEvent(new Event(applicationChange));
  }

  return <div className="space-y-4">
    <div className="volunteer-panel flex flex-wrap items-end gap-4">
      <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
        event.preventDefault();
        setSearch(String(new FormData(event.currentTarget).get("search")).trim());
        setPage(1);
      }}>
        <div>
          <label htmlFor="application-search" className="auth-label">Search applicants</label>
          <input id="application-search" name="search" className="input auth-control" type="search" maxLength={80} placeholder="Name or email" />
        </div>
        <Button variant="outline" type="submit" className="volunteer-action">Search</Button>
      </form>
      <div>
        <label htmlFor="applications-status" className="auth-label">Application status</label>
        <select id="applications-status" className="select auth-control" value={status}
          onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          {Object.entries(statusLabels).map(([value, label]) => <option value={value} key={value}>{label}</option>)}
        </select>
      </div>
    </div>
    {notice && <p role="status" className="volunteer-panel">{notice}</p>}
    {loading && <DashboardLoading label="Loading volunteer applications" />}
    {error && <div className="space-y-2"><p className="auth-error" role="alert">{error}</p><Button onClick={refresh}>Retry</Button></div>}
    {data?.applications.length === 0 && <EmptyState title="No matching applications" description="Try another status or applicant name." />}
    {data?.applications.length > 0 && <>
      <div role="region" aria-label="Volunteer applications table" tabIndex={0} className="volunteer-table overflow-x-auto">
        <table className="table min-w-[63rem]">
          <thead><tr>{["Applicant", "Profile", "Account", "Submitted", "Application", "Actions"].map((column) =>
            <th key={column} scope="col">{column}</th>)}</tr></thead>
          <tbody>{data.applications.map((application) => {
            const applicant = application.applicant;
            const reviewable = application.reviewable !== false && applicant?.role === "donor" && application.status === "pending";
            return <tr key={application.id}>
              <th scope="row"><div className="flex items-center gap-2">
                <UserAvatar image={applicant?.image} name={applicant?.name} />
                <div>{applicant?.name ?? "Account unavailable"}<small className="block break-all font-normal">{applicant?.email}</small></div>
              </div></th>
              <td>{applicant?.bloodGroup ?? "—"}<small className="block">{[applicant?.district, applicant?.upazila].filter(Boolean).join(", ")}</small></td>
              <td><span className="block capitalize">{applicant?.role}</span>{applicant && <StatusBadge status={applicant.status} />}</td>
              <td>{formatDate(application.createdAt)}<small className="block">{availabilityOptions[application.availability]}</small></td>
              <td><ApplicationStatus status={application.status} /></td>
              <td><div className="flex flex-wrap gap-2">
                <ApplicationDetails application={application} />
                {reviewable && applicant.status === "active" && <DonationDialog trigger="Approve" title="Approve Volunteer Application?"
                  confirm="Approve Application" cancelLabel="Cancel" onConfirm={(fields) => review(application, "approve", fields)}>
                  <p>This applicant will receive volunteer privileges and access to the Volunteer Dashboard.</p>
                </DonationDialog>}
                {reviewable && <DonationDialog trigger="Reject" title="Reject Volunteer Application?"
                  confirm="Reject Application" cancelLabel="Cancel" onConfirm={(fields) => review(application, "reject", fields)}>
                  <label className="auth-label">Rejection reason
                    <textarea name="reason" rows={3} required minLength={3} maxLength={350} className="textarea auth-control" />
                  </label>
                  <p className="text-sm text-secondary">The applicant can read this explanation.</p>
                </DonationDialog>}
              </div></td>
            </tr>;
          })}</tbody>
        </table>
      </div>
      {(page > 1 || data.pagination.totalPages > 1) && <nav className="flex flex-wrap items-center gap-2" aria-label="Application pages">
        <Button variant="outline" disabled={page <= 1} onClick={() => setPage(page - 1)}>Previous</Button>
        <span>Page {page} of {Math.max(page, data.pagination.totalPages)}</span>
        <Button variant="outline" disabled={page >= data.pagination.totalPages} onClick={() => setPage(page + 1)}>Next</Button>
      </nav>}
    </>}
    {data?.applications.length === 0 && page > 1 && <Button variant="outline" onClick={() => setPage(page - 1)}>Previous page</Button>}
  </div>;
}
