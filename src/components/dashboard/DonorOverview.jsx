"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faList, faClock, faDroplet, faCircleCheck } from "@fortawesome/free-solid-svg-icons";
import useDonationData from "@/hooks/useDonationData";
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
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        <Link href="/dashboard/create-donation-request" className="btn btn-primary">Create Donation Request</Link>
        <Link href="/dashboard/my-donation-requests" className="btn btn-outline">View My Donation Requests</Link>
        <Link href="/search" className="btn btn-outline">Search Donors</Link>
      </div>
      {notice && <p role="status" className="rounded-box border border-base-300 bg-base-200 p-3">{notice}</p>}
      {loading && !data && <DashboardLoading label="Loading your requests" />}
      {error && <div className="space-y-2">
        <p className="auth-error" role="alert">{error}</p><Button variant="outline" onClick={refresh}>Retry</Button>
      </div>}
      {loading && data && <p className="result-progress" role="status">Updating your requests</p>}
      {data && <>
        <dl className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {stats.map(([label, key, icon]) => (
            <div key={key} className="dashboard-card min-w-0 rounded-box border border-base-300 bg-base-200 p-4">
              <span className="public-icon mb-3"><FontAwesomeIcon icon={icon} /></span>
              <dt className="text-sm text-secondary">{label}</dt>
              <dd className="mt-1 font-heading text-2xl font-extrabold">{key === "total" ? data.total : data.counts[key]}</dd>
            </div>
          ))}
        </dl>
        <section className="dashboard-card rounded-box border border-base-300 bg-base-200 p-5" aria-labelledby="status-distribution">
          <h2 id="status-distribution" className="text-lg font-extrabold">Request status distribution</h2>
          {!data.total && <p className="mt-2 text-sm text-secondary">You haven’t created any donation requests yet.</p>}
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {statusOptions.map(([key, label]) => (
              <li key={key}>
                <div className="flex items-center justify-between gap-2 text-sm"><span>{label}</span><b>{data.counts[key]}</b></div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-base-300" aria-hidden="true">
                  <div className={"dashboard-bar h-full " + barColors[key]}
                    style={{ width: (data.total ? 100 * data.counts[key] / data.total : 0) + "%" }} />
                </div>
              </li>
            ))}
          </ul>
        </section>
        {data.requests.length > 0 && (
          <section className="space-y-4" aria-labelledby="recent-requests">
            <h2 id="recent-requests" className="text-lg font-extrabold">Recent donation requests</h2>
            <DonationRows requests={data.requests} onChange={(message) => {
              setNotice(message);
              refresh();
              router.refresh();
            }} />
            <Link className="btn btn-outline" href="/dashboard/my-donation-requests">View All My Requests</Link>
          </section>
        )}
      </>}
    </div>
  );
}
