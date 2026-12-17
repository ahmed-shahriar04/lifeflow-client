import Link from "next/link";
import { Suspense } from "react";
import RequestCard from "@/components/donations/RequestCard";
import EmptyState from "@/components/ui/EmptyState";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { getPendingDonations } from "@/lib/public-donations";

export const metadata = {
  title: "Blood Donation Requests",
  description: "Browse pending blood donation requests in Bangladesh by blood group, location, and donation date.",
};

async function RequestResults({ searchParams }) {
  const query = await searchParams;
  const requested = typeof query.page === "string" && /^[1-9]\d{0,4}$/.test(query.page) ? Number(query.page) : 1;
  const page = Math.min(requested, 10000);
  let result;
  try {
    result = await getPendingDonations({ page });
  } catch {
    return <p role="alert" className="auth-error">Requests could not be loaded. Please reload this page.</p>;
  }

  return (
    <>
      {result.requests.length ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {result.requests.map((request) => <RequestCard key={request.id} request={request} heading="h2" />)}
        </div>
      ) : <EmptyState title="No pending requests on this page" description="New blood donation requests will appear here." />}
      {(page > 1 || result.pagination.totalPages > 1) && (
        <nav aria-label="Blood request pages" className="mt-6 flex flex-wrap items-center gap-3">
          {page > 1 && <Link className="btn btn-outline" href={"?page=" + (page - 1)}>Previous</Link>}
          <span>Page {page}</span>
          {page < Math.min(10000, result.pagination.totalPages) && <Link className="btn btn-outline" href={"?page=" + (page + 1)}>Next</Link>}
        </nav>
      )}
    </>
  );
}

export default function RequestsPage({ searchParams }) {
  return (
    <section className="public-container public-section">
      <h1 className="public-heading">Blood Donation Requests</h1>
      <p className="mb-7 mt-3 text-secondary">Browse pending requests and sign in to view details or offer to donate.</p>
      <Suspense fallback={<LoadingSpinner label="Loading blood donation requests" />}>
        <RequestResults searchParams={searchParams} />
      </Suspense>
    </section>
  );
}
