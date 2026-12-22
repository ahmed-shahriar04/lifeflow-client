import ScrollReveal from "@/components/ui/ScrollReveal";
import Link from "next/link";
import BloodGroupMatch from "./BloodGroupMatch";
import StatusBadge from "@/components/ui/StatusBadge";
import { formatDonationDate } from "@/lib/donation-display";

export default function RequestCard({ request, donorGroup, heading: Heading = "h3", revealDelay, evaluation = false }) {
  return (
    <ScrollReveal as="article" className="flex min-w-0 flex-col items-start rounded-box border border-base-300 bg-base-200 p-5"
      animation={revealDelay === undefined ? null : "landing-rise"} revealDelay={revealDelay}>
      <div className="flex w-full flex-wrap items-center justify-between gap-2">
        <span className="public-icon font-heading font-bold">{request.bloodGroup}</span>
        {evaluation ? <StatusBadge label="Fictional request" /> : <StatusBadge status={request.status} />}
      </div>
      <Heading className="mt-4 max-w-full wrap-anywhere text-xl font-bold">{request.recipientName}</Heading>
      <p className="mt-2 text-sm text-secondary">{request.district}, {request.upazila}</p>
      <p className="mb-4 mt-1 text-sm text-secondary">
        <time dateTime={request.donationDate + "T" + request.donationTime + "+06:00"}>
          {formatDonationDate(request.donationDate)} · {request.donationTime} Dhaka time
        </time>
      </p>
      {donorGroup && <div className="mb-3"><BloodGroupMatch donorGroup={donorGroup} recipientGroup={request.bloodGroup} /></div>}
      {!evaluation && <Link href={"/blood-donation-requests/" + encodeURIComponent(request.id)} className="btn btn-outline public-action mt-auto">View Details</Link>}
    </ScrollReveal>
  );
}
