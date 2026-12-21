import ScrollReveal from "@/components/ui/ScrollReveal";
import { connection } from "next/server";
import EmptyState from "@/components/ui/EmptyState";
import ListSkeleton from "@/components/ui/ListSkeleton";
import SectionHeading from "@/components/ui/SectionHeading";
import RequestCard from "@/components/donations/RequestCard";
import { getPendingDonations } from "@/lib/public-donations";
import LandingLink from "./LandingLink";

export function UrgentRequestsContent({ requests, loading = false }) {
  return (
    <section className="landing-band">
      <div className="landing-container landing-section">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <ScrollReveal>
            <SectionHeading>Urgent blood requests</SectionHeading>
            <p className="mt-3 text-secondary">Find pending requests and see where someone needs a donor.</p>
          </ScrollReveal>
          <LandingLink href="/blood-donation-requests">View All Requests</LandingLink>
        </div>
        <div className="mt-7">
          {loading ? <ListSkeleton className="landing-request-list" label="Loading urgent blood requests" /> : requests?.length ? (
            <div className="landing-request-list">
              {requests.map((request, index) => <RequestCard key={request.id} request={request} revealDelay={index * 50} />)}
            </div>
          ) : requests
            ? <ScrollReveal><EmptyState title="No pending blood requests" description="New requests will appear here as they are posted." /></ScrollReveal>
            : <ScrollReveal as="p" role="alert" className="auth-error">Requests could not be loaded. Please reload this page.</ScrollReveal>}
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
