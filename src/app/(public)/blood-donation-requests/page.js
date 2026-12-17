import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHandHoldingHeart } from "@fortawesome/free-solid-svg-icons";
import LandingLink from "@/components/home/LandingLink";
import { landingFont } from "@/components/home/landing-font";
import DirectoryRequestCard from "@/components/donations/DirectoryRequestCard";
import EmptyState from "@/components/ui/EmptyState";
import LoadingSpinner from "@/components/ui/LoadingSpinner";
import { bloodGroups } from "@/lib/auth-input";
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
  return route + "?" + query + "#requests";
}

function RequestFilters({ filters, districts, total }) {
  return (
    <form action={requestsAnchor} className="requests-filters" data-aos="landing-rise">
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
      <div className="flex flex-wrap items-center gap-3">
        <button className="btn btn-primary rounded-full" type="submit">Apply filters</button>
        <Link className="btn btn-ghost rounded-full" href={requestsAnchor}>Reset filters</Link>
      </div>
      <p role="status" className="text-sm font-semibold text-secondary sm:col-span-2 lg:col-span-1">
        {total === undefined ? "Result count unavailable" : `${total} matching ${total === 1 ? "request" : "requests"}`}
      </p>
    </form>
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
  const filters = { bloodGroup, districtId };
  const result = await getPendingDonations({ page, ...filters }).catch(() => null);
  const totalPages = Math.max(1, Math.min(10000, result?.pagination.totalPages ?? 1));

  return (
    <>
      <RequestFilters key={bloodGroup + ":" + districtId} filters={filters} districts={districts} total={result?.pagination.total} />
      {!result ? <p role="alert" className="auth-error">Requests could not be loaded. Apply filters to try again.</p>
        : result.requests.length ? (
          <div className="requests-grid">
            {result.requests.map((request, index) => <DirectoryRequestCard request={request} key={request.id} delay={(index % 3) * 50} />)}
          </div>
        ) : (
          <EmptyState
            title={bloodGroup || districtId ? "No requests match these filters" : page > 1 ? "No requests on this page" : "No pending blood requests"}
            description={bloodGroup || districtId ? "Try another blood group or district, or reset the filters." : "New requests will appear here as they are posted."} />
        )}
      {result && (page > 1 || totalPages > 1) && (
        <nav aria-label="Blood request pages" className="requests-pagination">
          {page > 1 && <LandingLink href={pageLink(Math.min(page - 1, totalPages), filters)} direction="left">Previous</LandingLink>}
          <span>Page {page} of {Math.max(page, totalPages)}</span>
          {page < totalPages && <LandingLink href={pageLink(page + 1, filters)}>Next</LandingLink>}
        </nav>
      )}
    </>
  );
}

export default function RequestsPage({ searchParams }) {
  return (
    <div className={`landing requests-page ${landingFont.variable}`}>
      <section className="landing-hero requests-hero">
        <div className="landing-container landing-hero-grid">
          <div className="landing-hero-copy">
            <nav className="requests-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Blood Requests</span>
            </nav>
            <h1 data-aos="landing-rise">Someone needs<br />your <span className="public-accent">help.</span></h1>
            <p data-aos="landing-rise" data-aos-delay="50">A single act of kindness can change a life. Find blood donation requests and become someone&apos;s reason to hope.</p>
            <div className="landing-actions">
              <LandingLink href="#requests" direction="down" revealDelay={100}>Explore Requests</LandingLink>
            </div>
          </div>
          <figure className="landing-hero-photo requests-hero-photo" data-aos="landing-rise" data-aos-delay="100">
            <div>
              <Image src="/images/landing-clinic.webp" alt="A person donating blood in a sunlit clinic"
                fill preload sizes="(min-width: 900px) 35vw, 89vw" className="object-cover" />
            </div>
          </figure>
        </div>
      </section>

      <section className="landing-impact requests-impact" aria-labelledby="requests-impact-title">
        <div data-aos="landing-rise">
          <h2 id="requests-impact-title">Every drop makes a difference.</h2>
          <p>Find someone you can help today.</p>
        </div>
        <FontAwesomeIcon icon={faHandHoldingHeart} aria-hidden="true" data-aos="landing-rise" data-aos-delay="50" />
      </section>

      <section id="requests" className="landing-container landing-section requests-directory" aria-labelledby="requests-title">
        <div data-aos="landing-rise">
          <p className="requests-kicker">Be the reason someone smiles</p>
          <h2 id="requests-title">Blood donation requests</h2>
          <p className="landing-lede">Explore active requests from people in need.</p>
        </div>
        <Suspense fallback={<LoadingSpinner label="Loading blood donation requests" />}>
          <RequestResults searchParams={searchParams} />
        </Suspense>
      </section>

      <section className="landing-section landing-container">
        <div className="requests-cta landing-split">
          <div data-aos="landing-rise">
            <h2>Be someone&apos;s reason to hope.</h2>
            <p className="landing-lede">Join our community of compassionate blood donors.</p>
            <div className="landing-actions"><LandingLink href="/register">Join as a Donor</LandingLink></div>
          </div>
          <figure className="landing-hero-photo requests-cta-photo" data-aos="landing-rise" data-aos-delay="50">
            <div>
              <Image src="/images/landing-donor.webp" alt="A donor gives a thumbs up during a blood donation"
                fill sizes="(min-width: 900px) 29vw, 75vw" className="object-cover" />
            </div>
          </figure>
        </div>
      </section>
    </div>
  );
}
