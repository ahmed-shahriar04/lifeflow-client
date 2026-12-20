"use client";

import { useRouter } from "next/navigation";
import Link from "next/link";
import { formatDonationDate } from "@/lib/donation-display";
import { donationApi } from "@/lib/donation-api";
import useDonationData from "@/hooks/useDonationData";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import StatusBadge from "@/components/ui/StatusBadge";
import Button from "@/components/ui/Button";
import DonationDialog from "./DonationDialog";

export default function DonationDetails({ id, user, saved }) {
  const router = useRouter();
  const { data, error, loading, refresh } = useDonationData("/" + id);

  if (loading) return <LoadingSpinner label="Loading request" />;
  if (error) return (
    <div className="space-y-3">
      <h1 className="public-heading">Donation request</h1>
      <p role="alert" className="auth-error">{error}</p>
      <div className="flex flex-wrap gap-2">
        <Button variant="outline" onClick={refresh}>Try again</Button>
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
      <article className="wrap-anywhere rounded-box border border-base-300 bg-base-200 p-5 sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <h1 className="min-w-0 text-3xl font-extrabold tracking-tight">{data.recipientName}</h1>
          <span aria-live="polite"><StatusBadge status={data.status} /></span>
        </div>
        {data.demo && <p className="mt-4 font-semibold text-secondary">Sample request · Fictional scenario for evaluation. Do not contact the hospital.</p>}
        <dl className="mt-6 grid gap-4 sm:grid-cols-2 md:grid-cols-3">
          {details.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="auth-label">{label}</dt>
              <dd className="text-secondary">{value || "Unavailable"}</dd>
            </div>
          ))}
        </dl>
        <section className="mt-6 border-t border-base-300 pt-5">
          <h2 className="text-lg font-bold">Request message</h2>
          <p className="mt-2 whitespace-pre-wrap leading-relaxed text-secondary">{data.requestMessage}</p>
        </section>
        {data.actions.confirm && (
          <div className="mt-6">
            <DonationDialog
              trigger="Donate" title="Confirm your donation" confirm="Confirm donation" variant="primary"
              onConfirm={async () => {
                await donationApi("/" + id + "/confirm", { method: "POST", updatedAt: data.updatedAt });
                refresh();
                router.refresh();
              }}>
              <div>
                <label htmlFor="confirm-donor-name" className="auth-label">Donor name</label>
                <input id="confirm-donor-name" className="input auth-control" readOnly value={user.name} />
              </div>
              <div>
                <label htmlFor="confirm-donor-email" className="auth-label">Donor email</label>
                <input id="confirm-donor-email" className="input auth-control" readOnly value={user.email} />
              </div>
            </DonationDialog>
          </div>
        )}
      </article>
    </>
  );
}
