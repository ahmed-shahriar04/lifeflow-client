"use client";

import { useId, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatDonationDate } from "@/lib/donation-display";
import { donationApi } from "@/lib/donation-api";
import useDonationData from "@/hooks/useDonationData";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import StatusBadge from "@/components/ui/StatusBadge";
import Button from "@/components/ui/Button";
import BloodGroupMatch from "./BloodGroupMatch";
import { matchesRedCellGroup } from "@/lib/red-cell-compatibility";
import DonationDialog from "./DonationDialog";

export default function DonationDetails({ id, user, saved, inDialog = false }) {
  const router = useRouter();
  const inputId = useId();
  const [confirmedRequest, setConfirmedRequest] = useState(null);
  const { data, error, status, loading, refresh } = useDonationData("/" + id);

  const Title = inDialog ? "h3" : "h1";
  const MessageTitle = inDialog ? "h4" : "h2";

  if (loading) return <LoadingSpinner label="Loading request" />;
  if (error) return (
    <div className="space-y-3">
      {!inDialog && <Title className="public-heading">Donation request</Title>}
      <p role="alert" className="auth-error">{error}</p>
      <div className="flex flex-wrap gap-2">
        {status === 401
          ? <Link className="btn btn-primary" href="/login?next=%2Fblood-donation-requests">Sign in</Link>
          : <Button variant="outline" onClick={refresh}>Try again</Button>}
        <Link className="btn btn-ghost" href="/blood-donation-requests">Browse requests</Link>
      </div>
    </div>
  );

  const details = [
    ["Requester name", data.requester?.name],
    ["Requester email", data.requester?.email],
    ["Recipient name", data.recipientName],
    ["Blood group", data.bloodGroup],
    ["District", data.district],
    ["Upazila", data.upazila],
    ["Hospital", data.hospitalName],
    ["Full address", data.fullAddress],
    ["Donation date", formatDonationDate(data.donationDate)],
    ["Donation time (Dhaka)", data.donationTime],
  ];

  return (
    <>
      {saved && <p role="status" className="mb-4 rounded-box border border-base-300 bg-base-200 p-3">
        {saved === "created" ? "Donation request created." : "Donation request updated."}
      </p>}
      <article className={inDialog ? "wrap-anywhere" : "wrap-anywhere rounded-box border border-base-300 bg-base-200 p-5 sm:p-8"}>
        <div className="flex flex-wrap items-start justify-between gap-3">
          <Title className="min-w-0 text-2xl font-extrabold tracking-tight sm:text-3xl">{data.recipientName}</Title>
          <span aria-live="polite"><StatusBadge status={data.status} /></span>
        </div>
        {data.demo && <p data-fixture-label className="mt-4 font-semibold text-secondary">Sample request · Fictional scenario for evaluation. Do not contact the hospital.</p>}
        <dl className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {details.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="auth-label">{label}</dt>
              <dd className="text-secondary">{value || "Unavailable"}</dd>
            </div>
          ))}
        </dl>
        <section className="mt-6 border-t border-base-300 pt-5">
          <MessageTitle className="text-lg font-bold">Request message</MessageTitle>
          <p className="mt-2 whitespace-pre-wrap leading-relaxed text-secondary">{data.requestMessage}</p>
        </section>
        {confirmedRequest === id && <p role="status" className="mt-6 font-semibold">
          {data.demo ? "Test request accepted. This assignment is for evaluation only."
            : "You are assigned to this request. Coordinate with the requester and donation center using the details above."}
        </p>}
        {user?.donorGroup && <div className="mt-6 space-y-1">
          <BloodGroupMatch donorGroup={user.donorGroup} recipientGroup={data.bloodGroup} />
          <p className="text-sm text-secondary">Standard red-cell matching only. A donation centre confirms suitability.</p>
        </div>}
        {user?.donorGroup && data.actions.edit && data.status === "pending" && (
          <div className="mt-4 space-y-2">
            <p className="text-sm text-secondary">You posted this request. Another compatible donor can accept it.</p>
            <Link href="/dashboard/my-donation-requests" className="btn btn-outline">Track my request</Link>
          </div>
        )}
        {data.demo && user?.donorGroup && !data.actions.edit && !data.actions.confirm && data.status === "pending" && (
          <div className="mt-4 space-y-2">
            <p className="text-sm text-secondary">This is an evaluation request. Accepting it requires an evaluation donor account and an available assignment.</p>
            <Link href="/blood-donation-requests?view=active#requests" className="btn btn-outline">Browse active requests</Link>
          </div>
        )}
        {data.actions.confirm && matchesRedCellGroup(user?.donorGroup, data.bloodGroup) && (
          <div className="mt-6">
            <DonationDialog
              trigger="Donate"
              title={data.demo ? "Confirm test acceptance" : "Confirm your donation"}
              confirm="Confirm donation" variant="primary"
              onConfirm={async () => {
                await donationApi("/" + id + "/confirm", { method: "POST", updatedAt: data.updatedAt });
                setConfirmedRequest(id);
                refresh();
                router.refresh();
              }}>
              <div>
                <label htmlFor={inputId + "-name"} className="auth-label">Donor name</label>
                <input id={inputId + "-name"} className="input auth-control" readOnly value={user.name} />
              </div>
              <div>
                <label htmlFor={inputId + "-email"} className="auth-label">Donor email</label>
                <input id={inputId + "-email"} className="input auth-control" readOnly value={user.email} />
              </div>
            </DonationDialog>
          </div>
        )}
      </article>
    </>
  );
}
