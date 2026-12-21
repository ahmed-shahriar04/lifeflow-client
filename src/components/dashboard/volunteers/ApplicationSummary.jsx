import StatusBadge from "@/components/ui/StatusBadge";
import { availabilityOptions, formatDate, statusLabels } from "./applications";

export function ApplicationStatus({ status }) {
  return <StatusBadge status={status} label={statusLabels[status]} />;
}

export default function ApplicationSummary({ application }) {
  return (
    <dl className="application-summary">
      <div><dt className="font-semibold">Submitted</dt><dd>{formatDate(application.createdAt)}</dd></div>
      <div><dt className="font-semibold">Availability</dt><dd>{availabilityOptions[application.availability]}</dd></div>
      <div className="application-summary-wide"><dt className="font-semibold">Motivation</dt><dd className="whitespace-pre-wrap wrap-anywhere">{application.motivation}</dd></div>
      {application.experience && <div className="application-summary-wide"><dt className="font-semibold">Experience</dt><dd className="whitespace-pre-wrap wrap-anywhere">{application.experience}</dd></div>}
      <div><dt className="font-semibold">Responsibilities</dt><dd>{application.acceptedResponsibilities ? "Agreement accepted" : "Agreement unavailable"}</dd></div>
      {application.reviewedAt && <div><dt className="font-semibold">Reviewed</dt><dd>{formatDate(application.reviewedAt)}</dd></div>}
      {application.reviewSource === "direct-promotion" && <div><dt className="font-semibold">Review source</dt><dd>Direct administrative promotion</dd></div>}
      {application.rejectionReason && <div className="application-summary-wide"><dt className="font-semibold">Review explanation</dt>
        <dd className="whitespace-pre-wrap wrap-anywhere">{application.rejectionReason}</dd></div>}
    </dl>
  );
}
