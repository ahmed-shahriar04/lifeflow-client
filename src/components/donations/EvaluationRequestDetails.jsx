"use client";

import { useId, useRef, useState } from "react";
import { formatDonationDate } from "@/lib/donation-display";
import { matchesRedCellGroup } from "@/lib/red-cell-compatibility";
import BloodGroupMatch from "./BloodGroupMatch";
import StatusBadge from "@/components/ui/StatusBadge";

export default function EvaluationRequestDetails({ request, donorGroup }) {
  const dialog = useRef(null);
  const title = useId();
  const [accepted, setAccepted] = useState(false);
  const canPreview = request.status === "pending" && matchesRedCellGroup(donorGroup, request.bloodGroup);
  const details = [
    ["Blood group", request.bloodGroup],
    ["Location", [request.district, request.upazila].filter(Boolean).join(", ")],
    ["Donation date", formatDonationDate(request.donationDate)],
    ["Donation time", request.donationTime + " Dhaka time"],
  ];

  return (
    <>
      <button type="button" className="btn btn-outline rounded-full" aria-haspopup="dialog"
        onClick={() => dialog.current.showModal()}>Preview test request</button>
      <dialog ref={dialog} className="modal" aria-labelledby={title}>
        <div className="modal-box bg-base-100 text-base-content">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <h2 id={title} className="text-xl font-bold">{request.recipientName}</h2>
            <StatusBadge status={accepted ? "inprogress" : request.status} />
          </div>
          <p className="mt-3 text-sm text-secondary">Fictional request for project evaluation. Do not contact the hospital.</p>
          {donorGroup && <div className="mt-3 space-y-1">
            <BloodGroupMatch donorGroup={donorGroup} recipientGroup={request.bloodGroup} />
            <p className="text-sm text-secondary">Standard red-cell matching only. A donation centre confirms suitability.</p>
          </div>}
          <dl className="mt-5 grid grid-cols-2 gap-4">
            {details.map(([label, value]) => (
              <div key={label} className="min-w-0 wrap-anywhere">
                <dt className="font-semibold">{label}</dt><dd>{value || "Unavailable"}</dd>
              </div>
            ))}
          </dl>
          {accepted && <p role="status" className="mt-4 text-sm font-semibold">Test accepted. This preview does not save a donor assignment.</p>}
          <form method="dialog" className="modal-action">
            <button className="btn btn-outline">Close</button>
            {canPreview && !accepted && <button type="button" className="btn btn-primary" onClick={() => setAccepted(true)}>
              Accept test request
            </button>}
          </form>
        </div>
      </dialog>
    </>
  );
}
