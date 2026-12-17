"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faDroplet, faFileArrowDown, faMagnifyingGlass, faRotateLeft } from "@fortawesome/free-solid-svg-icons";
import { bloodGroups } from "@/lib/auth-input";
import LocationFields from "@/components/auth/LocationFields";
import DonorCard from "./DonorCard";
import Button from "@/components/ui/Button";

const pageSize = 9;
const sampleDonorCount = 45;
const sampleLocations = [["Dhaka", "Dhanmondi"], ["Chattogram", "Pahartali"], ["Sylhet", "Sylhet Sadar"]];

function samplePage(page = 1) {
  const start = (page - 1) * pageSize;
  const donors = Array.from({ length: Math.min(pageSize, sampleDonorCount - start) }, (_, offset) => {
    const index = start + offset;
    const [district, upazila] = sampleLocations[index % sampleLocations.length];
    return { name: "Sample donor " + (index + 1), bloodGroup: bloodGroups[index % bloodGroups.length], district, upazila };
  });
  return {
    sample: true, page,
    result: { donors, pagination: { total: sampleDonorCount, totalPages: Math.ceil(sampleDonorCount / pageSize) } },
  };
}

export default function DonorSearch() {
  const controller = useRef(null);
  const [formVersion, setFormVersion] = useState(0);
  const [search, setSearch] = useState(null);
  const [formError, setFormError] = useState("");

  useEffect(() => () => controller.current?.abort(), []);

  async function run(filters, page) {
    controller.current?.abort();
    const request = new AbortController();
    controller.current = request;
    setSearch({ filters, page, loading: true });
    const query = new URLSearchParams({
      bloodGroup: filters.bloodGroup, districtId: filters.districtId, upazilaId: filters.upazilaId,
      page: String(page), limit: String(pageSize),
    });

    try {
      const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/api/donors/search?" + query, {
        cache: "no-store", signal: AbortSignal.any([request.signal, AbortSignal.timeout(8000)]),
      });
      if (response.status === 429) throw new Error("Too many searches. Wait a minute and try again.");
      if (response.status === 400) throw new Error("Select a valid blood group, district, and upazila.");
      if (!response.ok) throw new Error("Donor search is temporarily unavailable.");
      const result = await response.json();
      if (controller.current === request && !request.signal.aborted) setSearch({ filters, page, result, searchedAt: new Date() });
    } catch (problem) {
      if (controller.current === request && !request.signal.aborted) {
        setSearch({ filters, page, error: problem.name === "Error" && !(problem instanceof TypeError)
          ? problem.message : "Donor search could not be completed. Try again." });
      }
    } finally {
      if (controller.current === request) controller.current = null;
    }
  }

  function submit(event) {
    event.preventDefault();
    if (controller.current) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    if (!data.get("bloodGroup") || !data.get("district") || !data.get("upazila")) {
      setFormError("Select a blood group, district, and upazila before searching.");
      return;
    }
    setFormError("");
    run({
      bloodGroup: data.get("bloodGroup"), districtId: data.get("district"), upazilaId: data.get("upazila"),
      district: form.elements.district.selectedOptions[0].text,
      upazila: form.elements.upazila.selectedOptions[0].text,
    }, 1);
  }

  function reset() {
    controller.current?.abort();
    controller.current = null;
    setSearch(null);
    setFormError("");
    setFormVersion((value) => value + 1);
  }

  function viewSamplePage(page) {
    controller.current?.abort();
    controller.current = null;
    setFormError("");
    setSearch(samplePage(page));
  }

  const result = search?.result;
  const page = search?.page ?? 1;
  const sample = search?.sample === true;
  const goToPage = (next) => sample ? viewSamplePage(next) : run(search.filters, next);

  return (
    <>
      <div className="donor-search-screen">
        <form key={formVersion} onSubmit={submit} className="donor-search-form" data-aos="landing-rise">
          <fieldset>
            <legend className="auth-label">Blood group</legend>
            <div className="donor-blood-grid">
              {bloodGroups.map((group) => (
                <label className="donor-blood-option" key={group}>
                  <input type="radio" name="bloodGroup" value={group} required className="sr-only" />
                  <FontAwesomeIcon icon={faDroplet} aria-hidden="true" />
                  <span>{group}</span>
                </label>
              ))}
            </div>
          </fieldset>
          <LocationFields />
          {formError && <p className="auth-error" role="alert">{formError}</p>}
          <div className="donor-search-actions">
            <button type="button" className="btn btn-ghost rounded-full" onClick={reset}>
              <FontAwesomeIcon icon={faRotateLeft} aria-hidden="true" /> Reset
            </button>
            <button type="submit" className="landing-link" disabled={Boolean(search?.loading)}>
              Search Donors <span aria-hidden="true"><FontAwesomeIcon icon={faMagnifyingGlass} /></span>
            </button>
            {process.env.NODE_ENV === "development" && (
              <Button variant="outline" onClick={() => viewSamplePage(1)}>Show sample donors</Button>
            )}
          </div>
        </form>

        <section className="donor-results" aria-label="Donor search results">
          {!search && (
            <div className="donor-search-state">
              <span className="donor-search-emblem" aria-hidden="true">
                <FontAwesomeIcon icon={faMagnifyingGlass} />
                <FontAwesomeIcon icon={faDroplet} />
              </span>
              <h3>Your search starts here.</h3>
              <p>Choose a blood group and location to discover matching donors.</p>
            </div>
          )}
          {search?.loading && (
            <>
              <p role="status" className="sr-only">Searching for donors</p>
              <div className="donor-results-grid" aria-hidden="true">
                {Array.from({ length: 3 }, (_, index) => <div className="donor-result-card donor-skeleton" key={index}><span /><span /><span /></div>)}
              </div>
            </>
          )}
          {search?.error && (
            <div className="donor-search-state">
              <p role="alert" className="auth-error">{search.error}</p>
              <Button variant="outline" onClick={() => run(search.filters, page)}>Retry</Button>
            </div>
          )}
          {result && <>
            <div className="donor-results-heading">
              <div>
                <h3>Search results</h3>
                <p role="status">
                  {result.pagination.total} {sample ? "sample donors" : result.pagination.total === 1 ? "matching donor" : "matching donors"}
                </p>
                {sample ? <p>Sample data for local testing</p> : (
                  <p>{search.filters.bloodGroup} · {search.filters.district} · {search.filters.upazila}</p>
                )}
              </div>
              {result.donors.length > 0 && (
                <button type="button" className="landing-link" onClick={() => window.print()}>
                  Save as PDF <span aria-hidden="true"><FontAwesomeIcon icon={faFileArrowDown} /></span>
                </button>
              )}
            </div>

            {result.donors.length ? (
              <ul className="donor-results-grid">
                {result.donors.map((donor, index) => <DonorCard key={index} donor={donor} sample={sample} delay={(index % 3) * 50} />)}
              </ul>
            ) : (
              <div className="donor-search-state">
                <h3>No matching donors found.</h3>
                <p>Try a different location or <Link href="/blood-donation-requests" className="link">explore blood donation requests</Link>.</p>
              </div>
            )}
            {(result.pagination.totalPages > 1 || page > 1) && (
              <nav aria-label="Donor results pages" className="donor-results-pages">
                <Button variant="outline" disabled={page <= 1} onClick={() => goToPage(page - 1)}>Previous</Button>
                <span>Page {page} of {Math.max(page, result.pagination.totalPages)}</span>
                <Button variant="outline" disabled={page >= Math.min(10000, result.pagination.totalPages)}
                  onClick={() => goToPage(page + 1)}>Next</Button>
              </nav>
            )}
            {!sample && result.donors.length > 0 &&
              <p className="text-sm text-secondary">Registered donors may be unavailable. A donation center determines eligibility.</p>}
          </>}
        </section>
      </div>

      {result?.donors.length > 0 && (
        <article id="donor-search-print" className="hidden">
          <p className="text-lg font-bold">LifeFlow</p>
          <h1 className="mt-2 text-2xl font-extrabold">{sample ? "Sample Donor List" : "Donor Search Results"}</h1>
          {!sample && <p className="mt-3">{search.filters.bloodGroup} · {search.filters.district} · {search.filters.upazila}</p>}
          {!sample && <p>Searched on {new Intl.DateTimeFormat("en-GB", { dateStyle: "long" }).format(search.searchedAt)}</p>}
          <p>{result.pagination.total} {sample ? "sample donors" : "matching donors"} · Exported page {page} of {Math.max(page, result.pagination.totalPages)} ({result.donors.length} on this page)</p>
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
