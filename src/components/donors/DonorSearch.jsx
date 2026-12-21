"use client";

import ScrollReveal from "@/components/ui/ScrollReveal";
import { useState } from "react";
import useDonationData from "@/hooks/useDonationData";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faFileArrowDown, faMagnifyingGlass, faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import BloodGroupRadio from "@/components/ui/BloodGroupRadio";
import LocationFields from "@/components/auth/LocationFields";
import DonorCard from "./DonorCard";
import Button from "@/components/ui/Button";
import ListSkeleton from "@/components/ui/ListSkeleton";

const pageSize = 9;

async function fetchDonors(query, { signal }) {
  const params = new URLSearchParams(query);
  const automatic = params.get("view") === "auto";
  if (automatic) params.delete("view");
  const options = { cache: "no-store", signal: AbortSignal.any([signal, AbortSignal.timeout(10_000)]) };
  async function read() {
    const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/api/donors/search?" + params, options);
    if (response.status === 429) throw new Error("Too many searches. Wait a minute and try again.");
    if (response.status === 400) throw new Error("Select a valid blood group, district, and upazila.");
    if (!response.ok) throw new Error("Donor search is temporarily unavailable.");
    return response.json();
  }
  let data = await read();
  if (automatic && data.pagination.total === 0) {
    params.set("view", "evaluation");
    data = await read();
  }
  return { ...data, searchedAt: new Date(), evaluation: params.get("view") === "evaluation" };
}

export default function DonorSearch() {
  const [formVersion, setFormVersion] = useState(0);
  const [{ filters, page }, setSearch] = useState({ filters: null, page: 1 });
  const [formError, setFormError] = useState("");
  const [selectedView, setEvaluation] = useState(null);
  const query = new URLSearchParams({ page: String(page), limit: String(pageSize) });
  if (selectedView === true) query.set("view", "evaluation");
  if (selectedView === null && !filters && page === 1) query.set("view", "auto");
  if (filters) {
    query.set("bloodGroup", filters.bloodGroup);
    query.set("districtId", filters.districtId);
    query.set("upazilaId", filters.upazilaId);
  }
  const { data, loading, error, refresh } = useDonationData(query.toString(), fetchDonors, { keepPreviousOnChange: true });
  const evaluation = selectedView ?? data?.evaluation ?? false;
  const result = data?.evaluation === evaluation ? data : undefined;
  const summary = filters ? [filters.bloodGroup, filters.district, filters.upazila].join(" · ") : evaluation ? "Project evaluation donors" : "All available donors";

  function submit(event) {
    event.preventDefault();
    if (loading) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!data.get("bloodGroup") || !data.get("district") || !data.get("upazila")) {
      setFormError("Select a blood group, district, and upazila before searching.");
      return;
    }
    setFormError("");
    setEvaluation(evaluation);
    setSearch({ filters: {
      bloodGroup: data.get("bloodGroup"), districtId: data.get("district"), upazilaId: data.get("upazila"),
      district: form.elements.district.selectedOptions[0].text,
      upazila: form.elements.upazila.selectedOptions[0].text,
    }, page: 1 });
  }

  function reset() {
    setSearch({ filters: null, page: 1 });
    setFormError("");
    setFormVersion((value) => value + 1);
  }

  const displayedPage = result?.pagination.page ?? page;

  function goToPage(next) {
    setEvaluation(evaluation);
    setSearch({ filters, page: next });
  }

  return (
    <>
      <div className="donor-search-screen">
        <div className="mb-4 flex flex-wrap gap-3">
          <Button variant="outline" aria-pressed={!evaluation} onClick={() => { setEvaluation(false); setSearch({ filters, page: 1 }); }}>Available donors</Button>
          <Button variant="outline" aria-pressed={evaluation} onClick={() => { setEvaluation(true); setSearch({ filters, page: 1 }); }}>Project evaluation donors</Button>
        </div>
        {evaluation && <p className="auth-privacy mb-4">
          {selectedView === null && "There are no available donors to show. "}
          These fictional donor profiles are for project evaluation.
        </p>}
        <ScrollReveal as="form" key={formVersion} onSubmit={submit} className="donor-search-form">
          <BloodGroupRadio />
          <LocationFields />
          {formError && <p className="auth-error" role="alert">{formError}</p>}
          <div className="donor-search-actions">
            <button type="button" className="btn btn-ghost rounded-full" onClick={reset}>
              <FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" /> Show All Donors
            </button>
            <button type="submit" className="landing-link" disabled={loading}>
              Search Donors <span aria-hidden="true"><FontAwesomeIcon icon={faMagnifyingGlass} /></span>
            </button>
          </div>
        </ScrollReveal>

        <section className="donor-results result-region" aria-label="Donor search results" data-updating={loading && Boolean(result)}>
          {loading && !result && <ListSkeleton label="Searching for donors" className="donor-results-grid" count={pageSize} />}
          {loading && result && <p className="result-progress" role="status">Updating donors</p>}
          {error && (
            <div className="donor-search-state">
              <p role="alert" className="auth-error">{error}</p>
              <Button variant="outline" onClick={refresh}>Retry</Button>
            </div>
          )}
          {result && <>
            <div className="donor-results-heading">
              <div>
                <h3>{filters ? "Search results" : evaluation ? "Project evaluation donors" : "All available donors"}</h3>
                <p role="status">
                  {result.pagination.total} {result.pagination.total === 1 ? "matching donor" : "matching donors"}
                </p>
                {filters && <p>{loading ? "Updating results…" : summary}</p>}
              </div>
              {!evaluation && result.donors.length > 0 && (
                <button type="button" className="landing-link" disabled={loading} onClick={() => window.print()}>
                  Save as PDF <span aria-hidden="true"><FontAwesomeIcon icon={faFileArrowDown} /></span>
                </button>
              )}
            </div>

            {result.donors.length ? (
              <ul className="donor-results-grid result-list" key={result.searchedAt.getTime()}>
                {result.donors.map((donor, index) => <DonorCard key={index} donor={donor} delay={(index % 3) * 50} />)}
              </ul>
            ) : (
              <div className="donor-search-state">
                <h3>{filters ? "No matching donors found." : "No donors are listed yet."}</h3>
                <p>Try a different location or <Link href="/blood-donation-requests" className="link">explore blood donation requests</Link>.</p>
              </div>
            )}
            {(result.pagination.totalPages > 1 || page > 1) && (
              <nav aria-label="Donor results pages" className="donor-results-pages">
                <Button variant="outline" disabled={loading || page <= 1} onClick={() => goToPage(page - 1)}>Previous</Button>
                <span>Page {displayedPage} of {Math.max(displayedPage, result.pagination.totalPages)}</span>
                <Button variant="outline" disabled={loading || page >= Math.min(10000, result.pagination.totalPages)}
                  onClick={() => goToPage(page + 1)}>Next</Button>
              </nav>
            )}
            {result.donors.length > 0 && !evaluation &&
              <p className="text-sm text-secondary">Registered donors may be unavailable. A donation center determines eligibility.</p>}
          </>}
        </section>
      </div>

      {!evaluation && !loading && result?.donors.length > 0 && (
        <article id="donor-search-print" className="hidden">
          <p className="text-lg font-bold">LifeFlow</p>
          <h1 className="mt-2 text-2xl font-extrabold">Donor Search Results</h1>
          <p className="mt-3">{summary}</p>
          <p>Searched on {new Intl.DateTimeFormat("en-GB", { dateStyle: "long" }).format(result.searchedAt)}</p>
          <p>{result.pagination.total} matching donors · Exported page {page} of {Math.max(page, result.pagination.totalPages)} ({result.donors.length} on this page)</p>
          <table className="mt-5 w-full text-left">
            <thead><tr><th scope="col">Name</th><th scope="col">Blood group</th><th scope="col">District</th><th scope="col">Upazila</th></tr></thead>
            <tbody>{result.donors.map((donor, index) => (
              <tr key={index}><td>{donor.name}</td><td>{donor.bloodGroup}</td><td>{donor.district}</td><td>{donor.upazila}</td></tr>
            ))}</tbody>
          </table>
        </article>
      )}
    </>
  );
}
