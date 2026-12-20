import ScrollReveal from "@/components/ui/ScrollReveal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faCalendarDay, faClock, faLocationDot } from "@fortawesome/free-solid-svg-icons";
import LandingLink from "@/components/home/LandingLink";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatDonationDate } from "@/lib/donation-display";

export default function DirectoryRequestCard({ request, delay = 0 }) {
  return (
    <ScrollReveal as="article" className="requests-card" revealDelay={delay}>
      <div className="flex items-center justify-between gap-3">
        <span className="requests-blood-mark" aria-label={"Blood group " + request.bloodGroup}>{request.bloodGroup}</span>
        <StatusBadge status={request.status} />
      </div>
      {request.demo && <p className="mt-2 text-sm font-semibold text-secondary">Sample request · For demonstration only</p>}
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
      <div className="mt-auto pt-5">
        <LandingLink href={"/blood-donation-requests/" + request.id} label={"View details for " + request.recipientName}>
          View Details
        </LandingLink>
      </div>
    </ScrollReveal>
  );
}
