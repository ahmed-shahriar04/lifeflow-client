import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";
import { connection } from "next/server";
import EmptyState from "@/components/ui/EmptyState";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import SectionHeading from "@/components/ui/SectionHeading";
import RequestCard from "@/components/donations/RequestCard";
import { getPendingDonations } from "@/lib/public-donations";

export function UrgentRequestsContent({ requests, loading = false }) {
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
          {loading ? <LoadingSpinner label="Loading urgent blood requests" /> : requests?.length ? (
            <div className="grid gap-4 md:grid-cols-3">
              {requests.map((request) => <RequestCard key={request.id} request={request} />)}
            </div>
          ) : requests
            ? <EmptyState title="No pending blood requests" description="New requests will appear here as they are posted." />
            : <p role="alert" className="auth-error">Requests could not be loaded. Please reload this page.</p>}
        </div>
      </div>
    </section>
  );
}

export default async function UrgentRequests() {
  await connection();
  let requests;
  try {
    ({ requests } = await getPendingDonations({ limit: 3 }));
  } catch {
    // An unavailable directory should not block the rest of the homepage.
  }
  return <UrgentRequestsContent requests={requests} />;
}
