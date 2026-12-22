import ScrollReveal from "@/components/ui/ScrollReveal";
import { getSession } from "@/lib/auth-session";
import { hasProfile } from "@/lib/auth-input";
import { connection } from "next/server";
import EmptyState from "@/components/ui/EmptyState";
import ListSkeleton from "@/components/ui/ListSkeleton";
import SectionHeading from "@/components/ui/SectionHeading";
import RequestCard from "@/components/donations/RequestCard";
import { getPendingDonations } from "@/lib/public-donations";
import LandingLink from "./LandingLink";

export function UrgentRequestsContent({ requests, donorGroup, evaluation = false, loading = false }) {
  return (
    <section className="landing-band">
      <div className="landing-container landing-section">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <ScrollReveal>
            <SectionHeading>Urgent blood requests</SectionHeading>
            <p className="mt-3 text-secondary">
              {evaluation ? "There are no active urgent requests right now." : "Find pending requests and see where someone needs a donor."}
            </p>
          </ScrollReveal>
          <LandingLink href={evaluation ? "/blood-donation-requests?view=evaluation" : "/blood-donation-requests"}>
            {evaluation ? "View Evaluation Requests" : "View All Requests"}
          </LandingLink>
        </div>
        <div className="mt-7">
          {loading ? <ListSkeleton className="landing-request-list" label="Loading urgent blood requests" /> : requests?.length ? (
            <>
              {evaluation && <div className="mb-4">
                <h3 className="text-xl font-bold">Project evaluation requests</h3>
                <p className="mt-1 text-sm text-secondary">These fictional requests are for evaluation. Do not contact the hospitals shown.</p>
              </div>}
              <div className="landing-request-list">
                {requests.map((request, index) => <RequestCard key={request.id} request={request} donorGroup={donorGroup}
                  evaluation={evaluation} heading={evaluation ? "h4" : "h3"} revealDelay={index * 50} />)}
              </div>
            </>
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
  const session = getSession().catch(() => null);
  let requests;
  try {
    ({ requests } = await getPendingDonations({ limit: 3 }));
  } catch {
    // An unavailable directory should not block the rest of the homepage.
  }
  const account = (await session)?.user;
  const donorGroup = account?.role === "donor" && account.status === "active" && hasProfile(account) ? account.bloodGroup : undefined;
  if (requests) {
    requests = requests.filter((request) => !request.demo);
    if (!requests.length) {
      const preview = await getPendingDonations({ limit: 3, evaluation: true }).catch(() => null);
      if (preview?.requests.length) return <UrgentRequestsContent requests={preview.requests} donorGroup={donorGroup} evaluation />;
    }
  }
  return <UrgentRequestsContent requests={requests} donorGroup={donorGroup} />;
}
