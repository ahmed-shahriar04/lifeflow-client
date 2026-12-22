"use client";

import { useEffect } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faHandHoldingHeart } from "@fortawesome/free-solid-svg-icons";
import Button from "@/components/ui/Button";
import DashboardLoading from "../DashboardLoading";
import useDonationData from "@/hooks/useDonationData";
import { applicationChange, applicationPath, managementPath, statusLabels, volunteerRequest } from "./applications";

export function VolunteerPromotion() {
  const { data, loading } = useDonationData("/mine", volunteerRequest);
  if (data && data.profile.role !== "donor") return null;
  const status = data?.applications[0]?.status;
  const canApply = data?.canApply === true;
  return <section className="volunteer-promotion flex flex-wrap justify-between gap-5">
    <div>
      <FontAwesomeIcon icon={faHandHoldingHeart} className="mb-2 text-2xl" aria-hidden="true" />
      <p className="dashboard-kicker">Volunteer Program</p>
      <h2 className="my-2 text-2xl font-bold">{status && !canApply ? statusLabels[status] : "Become a LifeFlow volunteer"}</h2>
      <p className="max-w-xl">Become a LifeFlow volunteer and help coordinate blood donation activities in your community.</p>
      <Link href={applicationPath} className="btn btn-primary volunteer-action mt-4">
        {canApply ? "Apply as a Volunteer" : loading ? "Volunteer Program" : "View application status"} <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
      </Link>
    </div>
  </section>;
}

export function useVolunteerStatistics(enabled = true) {
  const result = useDonationData(enabled ? "/statistics" : null, volunteerRequest, { keepPrevious: true });
  const { refresh } = result;
  useEffect(() => {
    if (!enabled) return;
    window.addEventListener(applicationChange, refresh);
    window.addEventListener("focus", refresh);
    return () => {
      window.removeEventListener(applicationChange, refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [enabled, refresh]);
  return result;
}

export function VolunteerStatistics() {
  const { data, loading, error, refresh } = useVolunteerStatistics();
  return <section className="volunteer-panel space-y-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <h2 className="text-xl font-bold">Volunteer applications</h2>
      <Link href={managementPath} className="btn btn-outline volunteer-action">Review applications <FontAwesomeIcon icon={faArrowRight} /></Link>
    </div>
    {loading && !data && <DashboardLoading label="Loading application counts" />}
    {error && <div><p role="alert" className="auth-error">{error}</p><Button onClick={refresh}>Retry</Button></div>}
    {data && <dl className="grid grid-cols-2 gap-3 sm:grid-cols-4">
      {[["total", "Total"], ["pending", "Pending"], ["approved", "Approved"], ["rejected", "Rejected"]]
        .map(([key, label]) => <div key={key} className="volunteer-count"><dt>{label}</dt><dd className="text-xl font-bold">{data[key]}</dd></div>)}
    </dl>}
  </section>;
}
