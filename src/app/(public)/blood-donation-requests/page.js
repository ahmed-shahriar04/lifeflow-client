import ScrollReveal from "@/components/ui/ScrollReveal";
import Image from "next/image";
import Link from "next/link";
import Form from "next/form";
import { Suspense } from "react";
import LandingLink from "@/components/home/LandingLink";
import { landingFont } from "@/components/home/landing-font";
import DirectoryRequestCard from "@/components/donations/DirectoryRequestCard";
import EmptyState from "@/components/ui/EmptyState";
import ListSkeleton from "@/components/ui/ListSkeleton";
import { getSession } from "@/lib/auth-session";
import { bloodGroups, hasProfile } from "@/lib/auth-input";
import { getPendingDonations } from "@/lib/public-donations";
import "../landing.css";
import "./requests.css";

const route = "/blood-donation-requests";
const requestsAnchor = route + "#requests";

export const metadata = {
  title: "Blood Donation Requests",
  description: "Browse pending blood donation requests in Bangladesh by blood group, location, and donation date.",
};

async function getDistricts() {
  const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/api/locations/districts", {
    next: { revalidate: 3600 },
    signal: AbortSignal.timeout(4500),
  });
  if (!response.ok) throw new Error("Districts unavailable.");
  return response.json();
}

function pageLink(page, filters) {
  const query = new URLSearchParams({ page: String(page) });
  if (filters.bloodGroup) query.set("bloodGroup", filters.bloodGroup);
  if (filters.districtId) query.set("districtId", filters.districtId);
  if (filters.date) query.set("date", filters.date);
  query.set("view", filters.evaluation ? "evaluation" : "active");
  return route + "?" + query + "#requests";
}

function RequestFilters({ filters, districts, total }) {
  return (
    <Form action={requestsAnchor} className="requests-filters">
      <input type="hidden" name="view" value={filters.evaluation ? "evaluation" : "active"} />
      <div>
        <label htmlFor="requests-blood" className="auth-label">Blood group</label>
        <select id="requests-blood" name="bloodGroup" defaultValue={filters.bloodGroup} className="select auth-control">
          <option value="">All blood groups</option>
          {bloodGroups.map((group) => <option key={group} value={group}>{group}</option>)}
        </select>
      </div>
      <div>
        <label htmlFor="requests-district" className="auth-label">District</label>
        <select id="requests-district" name="districtId" defaultValue={filters.districtId}
          className="select auth-control" disabled={!districts.length}>
          <option value="">{districts.length ? "All districts" : "Districts unavailable"}</option>
          {districts.map(({ id, name }) => <option key={id} value={id}>{name}</option>)}
        </select>
        {!districts.length && filters.districtId && <input type="hidden" name="districtId" value={filters.districtId} />}
      </div>
      <div>
        <label htmlFor="requests-date" className="auth-label">Donation date</label>
        <input id="requests-date" name="date" type="date" defaultValue={filters.date} className="input auth-control" />
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-primary rounded-full" type="submit">Apply filters</button>
        <Link className="btn btn-ghost rounded-full" href={route + (filters.evaluation ? "?view=evaluation#requests" : "?view=active#requests")}>Reset filters</Link>
      </div>
      <p role="status" className="text-sm font-semibold text-secondary sm:col-span-2 lg:col-span-1">
        {total === undefined ? "Result count unavailable" : `${total} matching ${total === 1 ? "request" : "requests"}`}
      </p>
    </Form>
  );
}

async function RequestResults({ searchParams }) {
  const query = await searchParams;
  const rawPage = typeof query.page === "string" && /^[1-9]\d{0,4}$/.test(query.page) ? Number(query.page) : 1;
  const page = Math.min(rawPage, 10000);
  const districtOptions = getDistricts().catch(() => []);
  const bloodGroup = bloodGroups.includes(query.bloodGroup) ? query.bloodGroup : "";
  const requestedDistrict = typeof query.districtId === "string" && /^[1-9]\d{0,5}$/.test(query.districtId) ? query.districtId : "";
  const districts = await districtOptions;
  const districtId = districts.length && !districts.some(({ id }) => id === requestedDistrict) ? "" : requestedDistrict;
  const candidate = typeof query.date === "string" && /^\d{4}-\d{2}-\d{2}$/.test(query.date)
    ? new Date(query.date) : null;
  const date = candidate && Number.isFinite(candidate.getTime()) && candidate.toISOString().slice(0, 10) === query.date
    ? query.date : "";
  const filters = { bloodGroup, districtId, date, evaluation: query.view === "evaluation" };
  let result = await getPendingDonations({ page, ...filters }).catch(() => null);
  const autoPreview = query.view === undefined && page === 1 && !bloodGroup && !districtId && !date
    && result?.pagination.total === 0;
  if (autoPreview) {
    const preview = await getPendingDonations({ page, evaluation: true }).catch(() => null);
    if (preview?.pagination.total > 0) {
      filters.evaluation = true;
      result = preview;
    }
  }
  const { evaluation } = filters;
  const session = result?.requests.length ? await getSession().catch(() => null) : null;
  const account = session?.user;
  const user = account?.status === "active" && hasProfile(account)
    ? { name: account.name, email: account.email, demo: account.demo === true, donorGroup: account.role === "donor" ? account.bloodGroup : undefined } : undefined;
  const totalPages = Math.max(1, Math.min(10000, result?.pagination.totalPages ?? 1));

  return (
    <>
      <div className="flex flex-wrap items-center gap-3">
        <Link className="btn btn-sm btn-outline" href={route + "?view=active#requests"} aria-current={!evaluation ? "page" : undefined}>Active requests</Link>
        <Link className="btn btn-sm btn-outline" href={route + "?view=evaluation#requests"} aria-current={evaluation ? "page" : undefined}>Project evaluation requests</Link>
      </div>
      {evaluation && <p className="auth-privacy">
        {autoPreview && "There are no active requests right now. "}
        These fictional listings are for project evaluation. Do not contact the hospitals shown.
      </p>}
      <RequestFilters key={evaluation + ":" + bloodGroup + ":" + districtId + ":" + date} filters={filters} districts={districts} total={result?.pagination.total} />
      {!result ? <p role="alert" className="auth-error">Requests could not be loaded. Apply filters to try again.</p>
        : result.requests.length ? (
          <div className="requests-grid result-list" key={evaluation + ":" + page + ":" + bloodGroup + ":" + districtId + ":" + date}>
            {result.requests.map((request, index) => <DirectoryRequestCard evaluation={evaluation} user={user} request={request} key={request.id} delay={(index % 3) * 50} />)}
          </div>
        ) : (
          <EmptyState
            title={bloodGroup || districtId || date ? "No requests match these filters" : page > 1 ? "No requests on this page" : "No pending blood requests"}
            description={bloodGroup || districtId || date ? "Try another blood group, district, or date, or reset the filters." : "New requests will appear here as they are posted."} />
        )}
      {result && (page > 1 || totalPages > 1) && (
        <nav aria-label="Blood request pages" className="requests-pagination">
          {page > 1 && <LandingLink href={pageLink(Math.min(page - 1, totalPages), filters)} direction="left" showProgress>Previous</LandingLink>}
          <span>Page {page} of {Math.max(page, totalPages)}</span>
          {page < totalPages && <LandingLink href={pageLink(page + 1, filters)} showProgress>Next</LandingLink>}
        </nav>
      )}
    </>
  );
}

export default function RequestsPage({ searchParams }) {
  return (
    <div className={`landing requests-page ${landingFont.variable}`}>
      <section id="requests" className="landing-container landing-section requests-directory" aria-labelledby="requests-title">
        <ScrollReveal>
          <h1 id="requests-title">Blood donation requests</h1>
          <p className="landing-lede">Explore active requests from people in need. To respond, sign in as a donor, open a pending request, and select Accept request.</p>
        </ScrollReveal>
        <Suspense fallback={<ListSkeleton label="Loading blood donation requests" className="requests-grid" count={9} />}>
          <RequestResults searchParams={searchParams} />
        </Suspense>
      </section>

      <section className="landing-section landing-container">
        <div className="requests-cta landing-split">
          <ScrollReveal>
            <h2>Be someone&apos;s reason to hope.</h2>
            <p className="landing-lede">Join our community of compassionate blood donors.</p>
            <div className="landing-actions"><LandingLink href="/register">Join as a Donor</LandingLink></div>
          </ScrollReveal>
          <ScrollReveal as="figure" className="landing-hero-photo requests-cta-photo" revealDelay="50">
            <div>
              <Image src="/images/landing-donor.webp" alt="A donor gives a thumbs up during a blood donation"
                fill sizes="(min-width: 900px) 29vw, 75vw" className="object-cover" />
            </div>
          </ScrollReveal>
        </div>
      </section>
    </div>
  );
}
