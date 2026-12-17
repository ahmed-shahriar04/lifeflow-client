"use client";

import { useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLock } from "@fortawesome/free-solid-svg-icons";
import { authenticatedRequest } from "@/lib/auth-client";
import { amountInMinorUnits, formatFunding } from "@/lib/funding";
import useDonationData from "@/hooks/useDonationData";
import Button from "@/components/ui/Button";
import DonationDialog from "@/components/donations/DonationDialog";
import EmptyState from "@/components/ui/EmptyState";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

const suggestions = ["5", "10", "25", "50"];
const dateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });

function GiveFund({ checkout }) {
  const [amount, setAmount] = useState("10");
  const attempt = useRef(null);
  const minor = amountInMinorUnits(amount);
  const unit = checkout.currency.toUpperCase();
  const allowed = minor !== null && minor >= checkout.minMinor && minor <= checkout.maxMinor;

  async function continueToCheckout() {
    if (!allowed) throw new Error("Enter an amount within the displayed limits, using up to two decimal places.");
    if (attempt.current?.minor !== minor) attempt.current = { minor, id: crypto.randomUUID() };

    try {
      const result = await authenticatedRequest("/fundings/checkout", {
        method: "POST", body: { requestId: attempt.current.id, amount },
      });
      const destination = URL.parse(result.url ?? "");
      if (destination?.origin !== "https://checkout.stripe.com" || destination.username || destination.password) {
        throw new Error("Stripe checkout could not be verified.");
      }
      window.location.assign(destination.href);
    } catch (error) {
      if (error.cause === 409) attempt.current = null;
      throw error;
    }
  }

  return (
    <DonationDialog trigger="Give Fund" title="Give Fund" confirm="Continue to Secure Checkout"
      variant="primary" onConfirm={continueToCheckout}>
      <p className="rounded-field bg-base-300 p-3 text-sm">
        <FontAwesomeIcon icon={faLock} /> Stripe Test Mode. No real money will move.
      </p>
      <p className="text-sm text-secondary">
        Your display name, contribution amount, and date will appear in the funding history for signed-in users after a verified payment.
      </p>
      <div className="flex flex-wrap gap-2" aria-label="Suggested amounts">
        {suggestions.filter((value) => Number(value) * 100 >= checkout.minMinor && Number(value) * 100 <= checkout.maxMinor)
          .map((value) => (
            <button key={value} type="button" className={"btn btn-sm " + (minor === Number(value) * 100 ? "btn-primary" : "btn-outline")}
              aria-pressed={minor === Number(value) * 100} onClick={() => setAmount(value)}>${value}</button>
          ))}
      </div>
      <div>
        <label className="auth-label" htmlFor="funding-amount">Amount ({unit})</label>
        <input id="funding-amount" className="input auth-control" type="text" inputMode="decimal" required
          value={amount} onChange={(event) => setAmount(event.target.value)} maxLength={9} aria-describedby="funding-limits" />
        <p id="funding-limits" className="mt-1 text-xs text-secondary">
          Enter {formatFunding(checkout.minMinor, checkout.currency)} to {formatFunding(checkout.maxMinor, checkout.currency)}.
        </p>
      </div>
      <p aria-live="polite" className="font-semibold">Contribution: {allowed ? formatFunding(minor, checkout.currency) : "—"}</p>
    </DonationDialog>
  );
}

export default function FundingPanel() {
  const [page, setPage] = useState(1);
  const { data, loading, error, refresh } = useDonationData("/fundings?page=" + page, authenticatedRequest);
  return (
    <div className="mt-6 space-y-5">
      {loading && <LoadingSpinner label="Loading funding history" />}
      {error && <div className="space-y-2"><p role="alert" className="auth-error">{error}</p>
        <Button variant="outline" onClick={refresh}>Retry</Button></div>}
      {data && <>
        {data.checkout.available ? <GiveFund checkout={data.checkout} /> : (
          <div className="space-y-2">
            <Button disabled>Give Fund</Button>
            <p role="status" className="text-sm text-secondary">Stripe test checkout is currently unavailable.</p>
          </div>
        )}
        <h2 className="text-xl font-extrabold">Funding history</h2>
        <p className="text-sm text-secondary">Only verified test contributions appear here.</p>
        {data.contributions.length ? (
          <div className="max-w-full overflow-x-auto rounded-box border border-base-300 bg-base-200"
            role="region" tabIndex={0} aria-label="Scrollable funding history">
            <table className="table min-w-[30rem]">
              <caption className="sr-only">Verified test contributions</caption>
              <thead><tr><th scope="col">Contributor name</th><th scope="col">Funding amount</th><th scope="col">Funding date</th></tr></thead>
              <tbody>{data.contributions.map((row, index) => (
                <tr key={index}>
                  <th scope="row" className="break-words">{row.contributorName}</th>
                  <td>{formatFunding(row.amountMinor, row.currency)}</td>
                  <td><time dateTime={row.paidAt}>{dateFormat.format(new Date(row.paidAt))}</time></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        ) : <EmptyState title="No verified contributions on this page" description="Successful test contributions will appear here." />}
        {(page > 1 || data.pagination.totalPages > 1) && <nav aria-label="Funding history pages" className="flex flex-wrap items-center gap-3">
          <Button variant="outline" disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</Button>
          <span>Page {page} of {Math.max(page, data.pagination.totalPages)}</span>
          <Button variant="outline" disabled={page >= Math.min(10000, data.pagination.totalPages)}
            onClick={() => setPage(page + 1)}>Next</Button>
        </nav>}
      </>}
    </div>
  );
}
