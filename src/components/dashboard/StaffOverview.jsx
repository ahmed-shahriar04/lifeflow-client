"use client";

import { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUsers, faHandHoldingHeart, faDroplet } from "@fortawesome/free-solid-svg-icons";
import useDonationData from "@/hooks/useDonationData";
import { authenticatedRequest } from "@/lib/auth-client";
import { statusOptions } from "@/lib/donation-display";
import { formatFunding } from "@/lib/funding";
import UserAvatar from "@/components/auth/UserAvatar";
import Button from "@/components/ui/Button";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

const dateLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const colors = { pending: "bg-warning", inprogress: "bg-info", done: "bg-success", canceled: "bg-secondary" };

export default function StaffOverview({ user }) {
  const [period, setPeriod] = useState("day");
  const { data, loading, error, refresh } = useDonationData("/dashboard/statistics?period=" + period, authenticatedRequest);
  const metrics = data && [
    ["Total Donors", data.totalDonors, faUsers],
    ["Total Funding", data.fundingAvailable
      ? (data.fundingTotals.length ? data.fundingTotals.map(({ amountMinor, currency }) => formatFunding(amountMinor, currency)).join(" · ") : formatFunding(0))
      : "Unavailable", faHandHoldingHeart],
    ["Total Blood Donation Requests", data.totalRequests, faDroplet],
  ];
  const max = data ? Math.max(1, ...data.trend.map(({ count }) => count)) : 1;

  return (
    <div className="space-y-6">
      <section aria-label="Your profile" className="flex flex-wrap items-center justify-between gap-4 rounded-box border border-base-300 bg-base-200 p-4">
        <div className="flex min-w-0 items-center gap-3">
          <UserAvatar image={user.image} size={48} />
          <div className="min-w-0">
            <p className="break-words font-bold">{user.name}</p>
            <p className="break-all text-sm text-secondary">{user.email}</p>
            <p className="text-xs capitalize text-secondary">{user.role}</p>
          </div>
        </div>
        <Link href="/dashboard/profile" className="btn btn-outline">My Profile</Link>
      </section>
      <div className="flex flex-wrap gap-2">
        <Link className="btn btn-primary" href="/dashboard/all-blood-donation-request">Manage Donation Requests</Link>
        {user.role === "admin" && <Link className="btn btn-outline" href="/dashboard/all-users">Manage Users</Link>}
      </div>
      <div>
        <label className="auth-label" htmlFor="trend-period">Trend period</label>
        <select id="trend-period" className="select" value={period} onChange={(event) => setPeriod(event.target.value)}>
          <option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option>
        </select>
      </div>
      {loading && <LoadingSpinner label="Loading management statistics" />}
      {error && <div className="space-y-2"><p role="alert" className="auth-error">{error}</p>
        <Button variant="outline" onClick={refresh}>Retry</Button></div>}
      {data && <>
        <dl className="grid gap-3 sm:grid-cols-3">
          {metrics.map(([label, value, icon]) => (
            <div key={label} className="min-w-0 rounded-box border border-base-300 bg-base-200 p-4">
              <span className="public-icon mb-3"><FontAwesomeIcon icon={icon} /></span>
              <dt className="text-sm text-secondary">{label}</dt>
              <dd className={"mt-1 font-heading font-extrabold " + (typeof value === "number" ? "text-2xl" : "text-sm")}>{value}</dd>
              {label === "Total Funding" && <p className="mt-1 text-xs text-secondary">Verified test payments, before refunds</p>}
            </div>
          ))}
        </dl>
        <div className="grid min-w-0 gap-4 xl:grid-cols-2">
          <section className="rounded-box border border-base-300 bg-base-200 p-5" aria-labelledby="staff-status">
            <h2 id="staff-status" className="text-lg font-extrabold">Request status distribution</h2>
            {!data.totalRequests && <p className="mt-2 text-sm text-secondary">No donation requests yet.</p>}
            <ul className="mt-4 grid gap-3">
              {statusOptions.map(([key, label]) => (
                <li key={key}>
                  <div className="flex justify-between gap-2 text-sm"><span>{label}</span><b>{data.counts[key]}</b></div>
                  <div className="mt-1 h-2 rounded-full bg-base-300" aria-hidden="true">
                    <div className={"h-full rounded-full " + colors[key]}
                      style={{ width: (data.totalRequests ? data.counts[key] / data.totalRequests * 100 : 0) + "%" }} />
                  </div>
                </li>
              ))}
            </ul>
          </section>
          <section className="rounded-box border border-base-300 bg-base-200 p-5" aria-labelledby="staff-trend">
            <h2 id="staff-trend" className="text-lg font-extrabold">Created request trends</h2>
            <p className="mt-1 text-sm text-secondary">Bucket start dates in Asia/Dhaka time.</p>
            {data.trend.every(({ count }) => count === 0) && <p className="mt-2 text-sm text-secondary">No requests were created in this period.</p>}
            <ul className="mt-4 grid gap-2">
              {data.trend.map(({ date, count }) => (
                <li key={date} className="grid grid-cols-[4.25rem_minmax(0,1fr)_auto] items-center gap-2 text-sm">
                  <time dateTime={date}>{dateLabel.format(new Date(date + "T00:00:00Z"))}</time>
                  <div aria-hidden="true" className="h-2 rounded-full bg-base-300">
                    <div className="h-full rounded-full bg-primary" style={{ width: count / max * 100 + "%" }} />
                  </div>
                  <b>{count}</b>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </>}
    </div>
  );
}
