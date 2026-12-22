"use client";

import { useState } from "react";
import useDonationData from "@/hooks/useDonationData";
import { authenticatedRequest } from "@/lib/auth-client";
import { formatFunding } from "@/lib/funding";
import { FundingHistory } from "./FundingPanel";
import "@/app/(public)/funding/funding.css";

export default function StaffFundingHistory() {
  const [selection, setSelection] = useState({ page: 1, mode: null });
  const { page, mode } = selection;
  const query = new URLSearchParams({ page: String(page) });
  if (mode) query.set("mode", mode);
  const { data, loading, error, refresh } = useDonationData("/fundings?" + query, authenticatedRequest);

  return <div className="space-y-4">
    <section className="dashboard-card flex flex-wrap items-end justify-between gap-4 rounded-box bg-base-200 p-5">
      <div>
        <label htmlFor="funding-mode" className="auth-label">Payment mode</label>
        <select id="funding-mode" className="select auth-control"
          value={mode ?? ""}
          onChange={(event) => setSelection({ page: 1, mode: event.target.value || null })}>
          <option value="">Current payment mode{data ? (data.checkout.live ? " (live)" : " (test)") : ""}</option>
          <option value="live">Live payments</option>
          <option value="test">Test payments</option>
        </select>
      </div>
      {data && <dl>
        <dt className="text-sm text-secondary">Verified total before refunds</dt>
        <dd className="text-xl font-bold">{formatFunding(data.statistics.amountMinor, data.statistics.currency)}</dd>
      </dl>}
    </section>
    <FundingHistory embedded data={data} loading={loading} error={error} refresh={refresh}
      page={page} changePage={(next) => setSelection({ page: next, mode })} />
  </div>;
}
