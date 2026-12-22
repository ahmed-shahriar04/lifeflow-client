"use client";

import { useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faUsers, faHandHoldingHeart, faDroplet } from "@fortawesome/free-solid-svg-icons";
import { donationApi } from "@/lib/donation-api";
import RequestDetailsDialog from "@/components/donations/RequestDetailsDialog";
import StatusBadge from "@/components/ui/StatusBadge";
import useDonationData from "@/hooks/useDonationData";
import { authenticatedRequest } from "@/lib/auth-client";
import { statusOptions } from "@/lib/donation-display";
import { formatFunding } from "@/lib/funding";
import UserAvatar from "@/components/auth/UserAvatar";
import Button from "@/components/ui/Button";
import ListSkeleton from "@/components/ui/ListSkeleton";
import DashboardLoading from "./DashboardLoading";

const dateLabel = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const colors = { pending: "bg-warning", inprogress: "bg-info", done: "bg-success", canceled: "bg-secondary" };

export function StaffManagementLinks({ admin = false }) {
  return <div className="staff-management-links flex flex-wrap gap-2">
    <Link className="btn btn-primary" href="/dashboard/all-blood-donation-request">Manage Donation Requests</Link>
    {admin && <Link className="btn btn-outline" href="/dashboard/all-users">Manage Users</Link>}
  </div>;
}

function RecentAccounts() {
  const { data, loading, error, refresh } = useDonationData("/users?limit=3", authenticatedRequest);
  return <section className="dashboard-card border border-base-300 bg-base-200 p-5">
    <h2 className="text-lg font-bold">Recently created accounts</h2>
    {loading && <DashboardLoading label="Loading accounts" />}
    {error && <Button onClick={refresh} variant="outline">Retry accounts</Button>}
    {data && !data.users.length && <p className="text-secondary">No user activity yet.</p>}
    <ul className="mt-3 divide-y divide-base-300">
      {data?.users.map((account) => <li className="flex items-center gap-2 py-2" key={account.id}>
        <UserAvatar image={account.image} name={account.name} />
        <span className="min-w-0 wrap-anywhere">{account.name}</span>
        {account.createdAt && <time className="ml-auto shrink-0 text-sm text-secondary" dateTime={account.createdAt}>{dateLabel.format(new Date(account.createdAt))}</time>}
      </li>)}
    </ul>
  </section>;
}

function RecentRequests({ preview }) {
  const { data, loading, error, refresh } = useDonationData("/manage?limit=3", donationApi);
  return <section className="dashboard-card border border-base-300 bg-base-200 p-5">
    <h2 className="text-lg font-bold">Recent donation requests</h2>
    {loading && <ListSkeleton label="Loading recent requests" compact />}
    {error && <Button onClick={refresh} variant="outline">Retry requests</Button>}
    {data && !data.requests.length && <p className="text-secondary">No donation requests yet.</p>}
    <ul className="mt-3 divide-y divide-base-300">
      {data?.requests.map((request, index) => <li className="result-row flex items-center gap-2 py-2" style={{ "--result-delay": index * 40 + "ms" }} key={request.id}>
        {preview
          ? <RequestDetailsDialog id={request.id} className="link min-w-0 wrap-anywhere text-left">{request.recipientName}</RequestDetailsDialog>
          : <Link href={"/blood-donation-requests/" + encodeURIComponent(request.id)} className="link min-w-0 wrap-anywhere text-left">{request.recipientName}</Link>}
        {request.demo && <small data-fixture-label className="text-secondary">Sample</small>}
        <span className="ml-auto"><StatusBadge status={request.status} /></span>
      </li>)}
    </ul>
  </section>;
}

export default function StaffOverview({ user }) {
  const [period, setPeriod] = useState("day");
  const { data, loading, error, refresh } = useDonationData("/dashboard/statistics?period=" + period, authenticatedRequest);
  const metrics = data && [
    ["Total Donors", data.totalDonors, faUsers],
    ["Total verified funding", data.fundingAvailable
      ? (data.fundingTotals.length ? data.fundingTotals.map(({ amountMinor, currency }) => formatFunding(amountMinor, currency)).join(" · ") : formatFunding(0))
      : "Unavailable", faHandHoldingHeart],
    ["Total Blood Donation Requests", data.totalRequests, faDroplet],
  ];
  const max = data ? Math.max(1, ...data.trend.map(({ count }) => count)) : 1;
  const admin = user.role === "admin";
  const chartPoints = data?.trend.map(({ count }, index, series) => [
    (index + .5) / series.length * 100,
    99 - count / max * 98,
  ]) ?? [];
  const area = chartPoints.map(([x, y]) => x + "% " + y + "%");
  const line = [...chartPoints.map(([x, y]) => x + "% " + (y - .45) + "%"),
    ...chartPoints.toReversed().map(([x, y]) => x + "% " + (y + .45) + "%")];
  const periodControl = <div className="staff-trend-period">
    <label className="auth-label" htmlFor="trend-period">Trend period</label>
    <select id="trend-period" className="select" value={period} onChange={(event) => setPeriod(event.target.value)}>
      <option value="day">Daily</option><option value="week">Weekly</option><option value="month">Monthly</option>
    </select>
  </div>;

  const profileCard = (
    <section aria-label="Your profile" className="staff-profile flex flex-wrap items-center justify-between gap-4 rounded-box border border-base-300 bg-base-200 p-4">
      <div className="flex min-w-0 items-center gap-3">
        <UserAvatar image={user.image} name={user.name} size={48} />
        <div className="min-w-0">
          <p className="break-words font-bold">{user.name}</p>
          <p className="break-all text-sm text-secondary">{user.email}</p>
          <p className="text-xs capitalize text-secondary">{user.role}</p>
        </div>
      </div>
      <Link href="/dashboard/profile" className="btn btn-outline">My Profile</Link>
    </section>
  );

  return (
    <div className="admin-overview">
      {loading && <DashboardLoading label="Loading management statistics" />}
      {error && <div className="space-y-2"><p role="alert" className="auth-error">{error}</p>
        <Button variant="outline" onClick={refresh}>Retry</Button></div>}
      {data && <>
        <dl className="staff-metrics grid gap-3 sm:grid-cols-3">
          {metrics.map(([label, value, icon]) => (
            <div key={label} className="dashboard-card min-w-0 rounded-box border border-base-300 bg-base-200 p-4">
              <span className="public-icon mb-3"><FontAwesomeIcon icon={icon} /></span>
              <dt className="text-sm text-secondary">{label}</dt>
              <dd className={"mt-1 font-heading font-extrabold " + (typeof value === "number" ? "text-2xl" : "text-sm")}>{value}</dd>
              {label === "Total verified funding" && <p className="mt-1 text-xs text-secondary">{!data.fundingAvailable ? "Verified funding is temporarily unavailable." : data.fundingTotals.length ? "Verified Stripe payments, before refunds" : "No verified payments recorded."}</p>}
            </div>
          ))}
        </dl>
        {(data.demoDonors > 0 || data.demoRequests > 0) && <p data-fixture-label className="text-sm text-secondary">
          Includes {data.demoDonors} demo donors and {data.demoRequests} sample requests.
        </p>}
      </>}
      <div className="staff-analysis grid min-w-0 gap-4 xl:grid-cols-2">
        {data && <section className="staff-status dashboard-card rounded-box border border-base-300 bg-base-200 p-5" aria-labelledby="staff-status">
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
        </section>}
        <section className="staff-trend rounded-box border border-base-300 bg-base-200 p-5" aria-labelledby="staff-trend">
          <div className="staff-trend-heading">
            <div>
              <h2 id="staff-trend" className="text-lg font-extrabold">Created request trends</h2>
              <p className="mt-1 text-sm text-secondary">Bucket start dates in Asia/Dhaka time.</p>
            </div>
            {periodControl}
          </div>
          {data?.trend.every(({ count }) => count === 0) && <p className="mt-2 text-sm text-secondary">No requests were created in this period.</p>}
          {chartPoints.length > 0 && <div className="admin-trend-plot" aria-hidden="true"
            style={{ "--trend-area": "polygon(" + [...area, chartPoints.at(-1)[0] + "% 100%", chartPoints[0][0] + "% 100%"].join(",") + ")", "--trend-line": "polygon(" + line.join(",") + ")" }} />}
          {data && <ul className="staff-trend-series mt-4 grid gap-2">
            {data.trend.map(({ date, count }) => (
              <li key={date} className="grid grid-cols-[4.25rem_minmax(0,1fr)_auto] items-center gap-2 text-sm">
                <time dateTime={date}>{dateLabel.format(new Date(date + "T00:00:00Z"))}</time>
                <div aria-hidden="true" className="staff-trend-track h-2 rounded-full bg-base-300">
                  <div className="dashboard-bar h-full rounded-full bg-primary" style={{ "--staff-trend-fill": count / max * 100 + "%" }} />
                </div>
                <b>{count}</b>
              </li>
            ))}
          </ul>}
        </section>
      </div>
      <div className={"staff-recent grid min-w-0 gap-4" + (admin ? " xl:grid-cols-2" : "")}>
        <RecentRequests preview={admin} />
        {admin && <RecentAccounts />}
      </div>
      {profileCard}
    </div>
  );
}
