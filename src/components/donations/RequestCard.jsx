import ScrollReveal from "@/components/ui/ScrollReveal";
import Link from "next/link";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatDonationDate } from "@/lib/donation-display";

export default function RequestCard({ request, heading: Heading = "h3", revealDelay }) {
  return (
    <ScrollReveal as="article" className="flex min-w-0 flex-col items-start rounded-box border border-base-300 bg-base-200 p-5"
      animation={revealDelay === undefined ? null : "landing-rise"} revealDelay={revealDelay}>
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <span className="public-icon font-heading font-bold">{request.bloodGroup}</span>
        <StatusBadge status={request.status} />
      </div>
      {request.demo && <p className="mt-2 text-sm font-semibold text-secondary">Sample request · For demonstration only</p>}
      <Heading className="mt-4 max-w-full wrap-anywhere text-xl font-bold">{request.recipientName}</Heading>
      <p className="mt-2 text-sm text-secondary">{request.district}, {request.upazila}</p>
      <p className="mb-4 mt-1 text-sm text-secondary">
        <time dateTime={request.donationDate + "T" + request.donationTime + "+06:00"}>
          {formatDonationDate(request.donationDate)} · {request.donationTime} Dhaka time
        </time>
      </p>
      <Link className="btn btn-outline public-action mt-auto" href={"/blood-donation-requests/" + request.id}
        aria-label={"View details for " + request.recipientName}>View Details</Link>
    </ScrollReveal>
  );
}
