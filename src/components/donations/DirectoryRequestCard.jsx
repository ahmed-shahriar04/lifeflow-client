import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCalendarDay, faClock, faLocationDot } from "@fortawesome/free-solid-svg-icons";
import BloodGroupMatch from "./BloodGroupMatch";
import EvaluationRequestDetails from "./EvaluationRequestDetails";
import LandingLink from "@/components/home/LandingLink";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatDonationDate } from "@/lib/donation-display";

export default function DirectoryRequestCard({ request, donorGroup, delay = 0, evaluation = false }) {
  return (
    <article className="requests-card" style={{ "--result-delay": delay + "ms" }}>
      <div className="flex items-center justify-between gap-3">
        <span className="requests-blood-mark" aria-label={"Blood group " + request.bloodGroup}>{request.bloodGroup}</span>
        <StatusBadge status={request.status} />
      </div>
      {request.demo && <p data-fixture-label className="mt-2 text-sm font-semibold text-secondary">Fictional request · Project evaluation only</p>}
      <h3>{request.recipientName}</h3>
      <dl className="requests-card-meta">
        <div>
          <dt className="sr-only">Location</dt>
          <dd><FontAwesomeIcon icon={faLocationDot} aria-hidden="true" /> {request.district}, {request.upazila}</dd>
        </div>
        <div>
          <dt className="sr-only">Donation date</dt>
          <dd><FontAwesomeIcon icon={faCalendarDay} aria-hidden="true" /> <time dateTime={request.donationDate}>{formatDonationDate(request.donationDate)}</time></dd>
        </div>
        <div>
          <dt className="sr-only">Donation time</dt>
          <dd><FontAwesomeIcon icon={faClock} aria-hidden="true" /> <time dateTime={request.donationDate + "T" + request.donationTime + "+06:00"}>{request.donationTime} Dhaka time</time></dd>
        </div>
      </dl>
      {donorGroup && <div className="mt-2"><BloodGroupMatch donorGroup={donorGroup} recipientGroup={request.bloodGroup} /></div>}
      <div className="mt-auto flex flex-wrap items-center gap-2 pt-5">
        <LandingLink href={"/blood-donation-requests/" + encodeURIComponent(request.id)}>View Details</LandingLink>
        {(evaluation || request.demo) && donorGroup && <EvaluationRequestDetails request={request} donorGroup={donorGroup} />}
      </div>
    </article>
  );
}
