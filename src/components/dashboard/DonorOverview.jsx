"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faList, faClock, faDroplet, faCircleCheck } from "@fortawesome/free-solid-svg-icons";
import useDonationData from "@/hooks/useDonationData";
import { VolunteerPromotion } from "./volunteers/VolunteerOverview";
import DashboardLoading from "./DashboardLoading";
import Button from "@/components/ui/Button";
import DonationRows from "@/components/donations/DonationRows";
import { statusOptions } from "@/lib/donation-display";

const stats = [
  ["Total Requests", "total", faList], ["Pending Requests", "pending", faClock],
  ["In Progress Requests", "inprogress", faDroplet], ["Completed Requests", "done", faCircleCheck],
];
const barColors = { pending: "bg-warning", inprogress: "bg-info", done: "bg-success", canceled: "bg-secondary" };

export default function DonorOverview() {
  const router = useRouter();
  const { data, loading, error, refresh } = useDonationData("/mine/statistics", undefined, { keepPrevious: true });
  const [notice, setNotice] = useState("");

  return (
    <div className="donor-overview">
      {notice && <p role="status" className="rounded-box border border-base-300 bg-base-200 p-3">{notice}</p>}
      {loading && !data && <DashboardLoading label="Loading your requests" />}
      {error && <div className="space-y-2">
        <p className="auth-error" role="alert">{error}</p><Button variant="outline" onClick={refresh}>Retry</Button>
      </div>}
      {loading && data && <p className="result-progress" role="status">Updating your requests</p>}
      {data && (
        <dl className="donor-metrics">
          {stats.map(([label, key, icon]) => (
            <div key={key} className="dashboard-card donor-metric" data-metric={key}>
              <div>
                <dt>{label}</dt>
                <dd>{key === "total" ? data.total : data.counts[key]}</dd>
              </div>
              <span className="donor-metric-icon"><FontAwesomeIcon icon={icon} aria-hidden="true" /></span>
            </div>
          ))}
        </dl>
      )}
      <div className="donor-overview-panels">
        <section className="dashboard-card donor-overview-card" aria-labelledby="status-distribution">
          <h2 id="status-distribution" className="text-lg font-extrabold">Request status distribution</h2>
          {data && (
            <ul className="mt-4 grid gap-4">
              {statusOptions.map(([key, label]) => (
                <li key={key}>
                  <div className="flex items-center justify-between gap-2 text-sm"><span>{label}</span><b>{data.counts[key]}</b></div>
                  <div className="donor-status-track" aria-hidden="true">
                    <div className={"dashboard-bar h-full rounded-full " + barColors[key]}
                      style={{ width: (data.total ? 100 * data.counts[key] / data.total : 0) + "%" }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
        <VolunteerPromotion />
      </div>
      <section className="dashboard-card donor-overview-card space-y-4" aria-labelledby="recent-requests">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 id="recent-requests" className="text-lg font-extrabold">Recent donation requests</h2>
          <div className="flex flex-wrap gap-2">
            <Link className="btn btn-outline" href="/dashboard/my-donation-requests">View All My Requests</Link>
            <Link className="btn btn-outline" href="/dashboard/donation-history">View My Donation History</Link>
          </div>
        </div>
        {data && (data.requests.length ? (
          <DonationRows requests={data.requests} onChange={(message) => {
            setNotice(message);
            refresh();
            router.refresh();
          }} />
        ) : <p className="text-sm text-secondary">You haven’t created any donation requests yet.</p>)}
      </section>
    </div>
  );
}
