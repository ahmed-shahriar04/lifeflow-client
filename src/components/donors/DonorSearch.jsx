"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLocationDot, faMagnifyingGlass, faPrint } from "@fortawesome/free-solid-svg-icons";
import { bloodGroups } from "@/lib/auth-input";
import LocationFields from "@/components/auth/LocationFields";
import UserAvatar from "@/components/auth/UserAvatar";
import Button from "@/components/ui/Button";
import EmptyState from "@/components/ui/EmptyState";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

const pageSize = 9;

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

  const result = search?.result;
  const page = search?.page ?? 1;

  return (
    <>
      <div className="donor-search-screen">
        <form key={formVersion} onSubmit={submit} className="mt-6 rounded-box border border-base-300 bg-base-200 p-4 sm:p-6">
          <fieldset className="grid min-w-0 gap-4 md:grid-cols-[1fr_2fr]">
            <div>
              <label htmlFor="search-blood-group" className="auth-label">Blood group</label>
              <select id="search-blood-group" name="bloodGroup" required defaultValue="" className="select auth-control">
                <option value="">Select blood group</option>
                {bloodGroups.map((group) => <option key={group}>{group}</option>)}
              </select>
            </div>
            <LocationFields />
          </fieldset>
          {formError && <p className="auth-error mt-3" role="alert">{formError}</p>}
          <div className="mt-5 flex flex-wrap gap-2">
            <Button type="submit" loading={Boolean(search?.loading)}><FontAwesomeIcon icon={faMagnifyingGlass} /> Search Donors</Button>
            <Button variant="outline" onClick={reset}>Reset Filters</Button>
          </div>
        </form>

        <section className="mt-8 space-y-4" aria-labelledby="search-results">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="search-results" className="text-xl font-extrabold">Search results</h2>
              {search && <p className="mt-1 break-words text-sm text-secondary">
                {search.filters.bloodGroup} · {search.filters.district} · {search.filters.upazila}
              </p>}
            </div>
            <Button variant="outline" disabled={!result?.donors.length} onClick={() => window.print()}>
              <FontAwesomeIcon icon={faPrint} /> Save as PDF
            </Button>
          </div>
          {result?.donors.length > 0 && <p className="text-sm text-secondary">
            Choose Save as PDF in the print dialog to save this results page.
          </p>}
          {!search && <EmptyState title="Choose filters to find donors" description="Select a blood group, district, and upazila, then select Search Donors." />}
          {search?.loading && <LoadingSpinner label="Searching for donors" />}
          {search?.error && <div className="space-y-2">
            <p role="alert" className="auth-error">{search.error}</p>
            <Button variant="outline" onClick={() => run(search.filters, page)}>Retry</Button>
          </div>}
          {result && <>
            <p role="status" className="text-sm font-semibold">
              {result.pagination.total} matching {result.pagination.total === 1 ? "donor" : "donors"}
            </p>
            {result.donors.length ? (
              <ul className="grid auto-rows-fr gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {result.donors.map((donor, index) => (
                  <li key={index} className="flex min-w-0 items-start gap-3 rounded-box border border-base-300 bg-base-200 p-4">
                    <UserAvatar image={donor.image} size={46} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <h3 className="min-w-0 break-words font-extrabold">{donor.name}</h3>
                        <span className="badge status-badge status-error">{donor.bloodGroup}</span>
                      </div>
                      <p className="mt-2 break-words text-sm text-secondary">
                        <FontAwesomeIcon icon={faLocationDot} /> {donor.district}, {donor.upazila}
                      </p>
                      <p className="mt-1 text-xs text-secondary">Registered donor</p>
                    </div>
                  </li>
                ))}
              </ul>
            ) : <EmptyState title="No matching donors on this page" description="Try a different location or blood group." />}
            {(result.pagination.totalPages > 1 || page > 1) && (
              <nav aria-label="Donor results pages" className="flex flex-wrap items-center gap-3">
                <Button variant="outline" disabled={page <= 1} onClick={() => run(search.filters, page - 1)}>Previous</Button>
                <span>Page {page} of {Math.max(page, result.pagination.totalPages)}</span>
                <Button variant="outline" disabled={page >= Math.min(10000, result.pagination.totalPages)}
                  onClick={() => run(search.filters, page + 1)}>Next</Button>
              </nav>
            )}
          </>}
          <p className="text-sm text-secondary">Registered donors may be unavailable. A donation center determines eligibility.</p>
          <Link href="/dashboard/create-donation-request" className="link font-semibold">Create a blood donation request</Link>
        </section>
      </div>

      {result?.donors.length > 0 && (
        <article id="donor-search-print" className="hidden">
          <p className="text-lg font-bold">LifeFlow</p>
          <h1 className="mt-2 text-2xl font-extrabold">Donor Search Results</h1>
          <p className="mt-3">{search.filters.bloodGroup} · {search.filters.district} · {search.filters.upazila}</p>
          <p>Searched on {new Intl.DateTimeFormat("en-GB", { dateStyle: "long" }).format(search.searchedAt)}</p>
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
