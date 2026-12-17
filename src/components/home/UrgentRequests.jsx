import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import EmptyState from "@/components/ui/EmptyState";
import SectionHeading from "@/components/ui/SectionHeading";
import StatusBadge from "@/components/ui/StatusBadge";

export default function UrgentRequests({ requests = [] }) {
  const pending = requests.filter(({ status }) => status === "pending");
  return (
    <section className="border-y border-base-300 bg-base-200">
      <div className="public-container public-section">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <SectionHeading className="public-heading">Urgent blood requests</SectionHeading>
            <p className="mt-3 text-secondary">Find pending requests and see where someone needs a donor.</p>
          </div>
          <Link className="btn btn-outline public-action" href="/blood-donation-requests">
            View All Requests <FontAwesomeIcon icon={faArrowRight} />
          </Link>
        </div>
        <div className="mt-7">
          {pending.length ? (
            <div className="grid gap-4 md:grid-cols-3">
              {pending.map((request) => (
                <article key={request.id} className="rounded-box border border-base-300 p-5">
                  <StatusBadge status={request.status} />
                  <h3 className="mt-3 text-xl font-bold">{request.recipientName}</h3>
                  <p className="mt-2 text-sm text-secondary">
                    {request.bloodGroup} · {request.district}, {request.upazila}
                  </p>
                  <p className="mt-1 text-sm text-secondary">{request.donationDate} · {request.donationTime}</p>
                  <Link className="btn btn-outline public-action mt-4"
                    href={"/blood-donation-requests/" + encodeURIComponent(request.id)}>View Details</Link>
                </article>
              ))}
            </div>
          ) : <EmptyState title="No requests are published here yet"
            description="Pending requests will appear when the public request directory opens." />}
        </div>
      </div>
    </section>
  );
}
