"use client";

import { useId, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faEllipsis } from "@fortawesome/free-solid-svg-icons";
import { authenticatedRequest } from "@/lib/auth-client";
import { availableUserActions } from "@/lib/user-actions";
import useDonationData from "@/hooks/useDonationData";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import DashboardLoading from "./DashboardLoading";
import EmptyState from "@/components/ui/EmptyState";
import DonationDialog from "@/components/donations/DonationDialog";
import { applicationChange } from "./volunteers/applications";
import UserAvatar from "@/components/auth/UserAvatar";

function UserActions({ user, onChange }) {
  const dialog = useRef(null);
  const title = useId();
  const actions = availableUserActions(user);
  if (!actions.length) return <span className="text-secondary">—</span>;

  return (
    <>
      <button type="button" aria-label={"Actions for " + user.name} aria-haspopup="dialog"
        className="btn btn-square btn-ghost" onClick={() => dialog.current.showModal()}>
        <FontAwesomeIcon icon={faEllipsis} />
      </button>
      <dialog ref={dialog} className="modal" aria-labelledby={title}>
        <div className="modal-box workspace-popup">
          <h2 id={title} className="mb-4 text-lg font-bold">Actions for {user.name}</h2>
          <div className="grid gap-2">
            {actions.map(([label, field, value]) => (
              <DonationDialog key={label} trigger={label} title={label + "?"} confirm={label}
                onConfirm={async () => {
                  await authenticatedRequest("/users/" + user.id + "/" + field, {
                    method: "PATCH", body: { [field]: value },
                  });
                  dialog.current?.close();
                  onChange(field, value);
                }}>
                <p>{user.name} ({user.email}) will have {field} <strong>{value}</strong>.</p>
              </DonationDialog>
            ))}
          </div>
          <form method="dialog" className="modal-action"><button className="btn btn-outline">Close</button></form>
        </div>
      </dialog>
    </>
  );
}

export default function AdminUsers() {
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState("");
  const query = new URLSearchParams({ page: String(page), limit: "10" });
  if (status) query.set("status", status);
  if (search) query.set("search", search);
  const { data, loading, error, refresh } = useDonationData("/users?" + query, authenticatedRequest);

  function changed(field, value) {
    if (field === "role") window.dispatchEvent(new Event(applicationChange));
    setNotice(field === "role" ? "User role updated." : "User status updated.");
    if (field === "status" && status && status !== value && page > 1 && data.users.length === 1) setPage(page - 1);
    refresh();
    router.refresh();
  }

  return (
    <div className="min-w-0 space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <form className="flex flex-wrap items-end gap-2" onSubmit={(event) => {
          event.preventDefault();
          setSearch(new FormData(event.currentTarget).get("search").trim());
          setPage(1);
          setNotice("");
        }}>
          <div>
            <label htmlFor="users-search" className="auth-label">Search users</label>
            <input id="users-search" name="search" className="input auth-control" type="search" maxLength={80} placeholder="Name or email" />
          </div>
          <Button type="submit" variant="outline">Search</Button>
        </form>
        <div>
          <label htmlFor="users-status" className="auth-label">Filter by status</label>
          <select className="select" id="users-status" value={status}
            onChange={(event) => { setStatus(event.target.value); setPage(1); setNotice(""); }}>
            <option value="">All users</option><option value="active">Active</option><option value="blocked">Blocked</option>
          </select>
        </div>
      </div>
      {notice && <p role="status" className="rounded-box border border-base-300 bg-base-200 p-3">{notice}</p>}
      {loading && <DashboardLoading label="Loading users" />}
      {error && <div className="space-y-2"><p role="alert" className="auth-error">{error}</p>
        <Button variant="outline" onClick={refresh}>Retry</Button></div>}
      {data && <>
        {data.users.length ? (
          <div className="max-w-full overflow-x-auto rounded-box border border-base-300 bg-base-200"
            role="region" aria-label="Scrollable users table" tabIndex={0}>
            <table className="table min-w-[45rem]">
              <caption className="sr-only">LifeFlow users</caption>
              <thead><tr>{["User", "Email", "Blood group", "Role", "Status", "Actions"].map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
              <tbody>{data.users.map((user) => (
                <tr key={user.id}>
                  <th scope="row"><div className="flex items-center gap-2"><UserAvatar image={user.image} name={user.name} /><span className="min-w-0 wrap-anywhere">{user.name}</span></div></th>
                  <td className="wrap-anywhere">{user.email}</td>
                  <td>{user.bloodGroup ?? "—"}</td>
                  <td className="capitalize">{user.role}</td>
                  <td><StatusBadge status={user.status} /></td>
                  <td><UserActions user={user} onChange={changed} /></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <EmptyState title="No matching users" description="Choose another account status or clear the filter." />}
        {(page > 1 || data.pagination.totalPages > 1) && (
          <nav className="flex flex-wrap items-center gap-3" aria-label="User pages">
            <Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
            <span>Page {page} of {Math.max(1, data.pagination.totalPages)}</span>
            <Button variant="outline" disabled={page >= Math.min(10000, data.pagination.totalPages)}
              onClick={() => setPage(page + 1)}>Next</Button>
          </nav>
        )}
      </>}
    </div>
  );
}
