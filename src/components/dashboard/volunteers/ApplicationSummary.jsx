import { availabilityOptions, formatDate, statusLabels } from "./applications";

export function ApplicationStatus({ status }) {
  return <span className={"volunteer-status volunteer-status-" + status}>{statusLabels[status]}</span>;
}

export default function ApplicationSummary({ application }) {
  return (
    <dl className="grid gap-3">
      <div><dt className="font-semibold">Submitted</dt><dd>{formatDate(application.createdAt)}</dd></div>
      <div><dt className="font-semibold">Availability</dt><dd>{availabilityOptions[application.availability]}</dd></div>
      <div><dt className="font-semibold">Motivation</dt><dd className="whitespace-pre-wrap wrap-anywhere">{application.motivation}</dd></div>
      {application.experience && <div><dt className="font-semibold">Experience</dt><dd className="whitespace-pre-wrap wrap-anywhere">{application.experience}</dd></div>}
      <div><dt className="font-semibold">Responsibilities</dt><dd>Agreement accepted</dd></div>
      {application.reviewedAt && <div><dt className="font-semibold">Reviewed</dt><dd>{formatDate(application.reviewedAt)}</dd></div>}
      {application.reviewSource === "direct-promotion" && <div><dt className="font-semibold">Review source</dt><dd>Direct administrative promotion</dd></div>}
      {application.rejectionReason && <div><dt className="font-semibold">Review explanation</dt>
        <dd className="whitespace-pre-wrap wrap-anywhere">{application.rejectionReason}</dd></div>}
    </dl>
  );
}
