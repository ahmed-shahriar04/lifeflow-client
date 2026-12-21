"use client";

import ScrollReveal from "@/components/ui/ScrollReveal";
import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faHeart, faLock } from "@fortawesome/free-solid-svg-icons";
import { faStripe } from "@fortawesome/free-brands-svg-icons";
import { authenticatedRequest } from "@/lib/auth-client";
import { amountInMinorUnits, formatFunding } from "@/lib/funding";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

const presets = ["5", "10", "25", "50", "100", "250"];
const defaultPreset = "25";

export default function ContributionForm({ checkout, loading }) {
  const [selection, select] = useState(null);
  const [custom, setCustom] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const attempt = useRef(null);
  const submitting = useRef(false);
  const currency = checkout?.currency ?? "usd";
  const inRange = (minor) => minor !== null && minor >= checkout?.minMinor && minor <= checkout?.maxMinor;
  const selected = selection ?? (inRange(amountInMinorUnits(defaultPreset)) ? defaultPreset : "custom");
  const amount = selected === "custom" ? custom : selected;
  const minor = amountInMinorUnits(amount);
  const allowed = inRange(minor);

  useEffect(() => {
    // A restored page should allow another checkout attempt after returning from Stripe.
    function restore(event) {
      if (!event.persisted) return;
      submitting.current = false;
      setBusy(false);
    }
    window.addEventListener("pageshow", restore);
    return () => window.removeEventListener("pageshow", restore);
  }, []);

  async function submit(event) {
    event.preventDefault();
    if (submitting.current || !checkout?.available) return;
    if (!allowed) {
      setError("Enter an amount within the displayed limits, using up to two decimal places.");
      return;
    }
    submitting.current = true;
    setBusy(true);
    setError("");
    try {
      if (attempt.current?.minor !== minor) attempt.current = { minor, id: crypto.randomUUID() };
      const result = await authenticatedRequest("/fundings/checkout", {
        method: "POST", body: { live: checkout.live === true, requestId: attempt.current.id, amount },
      });
      const destination = URL.parse(result?.url ?? "");
      if (destination?.origin !== "https://checkout.stripe.com" || destination.username || destination.password) {
        throw new Error();
      }
      window.location.assign(destination.href);
    } catch (failure) {
      if (failure.cause === 409) attempt.current = null;
      setError(failure.cause === 429 ? "Too many checkout attempts. Wait a minute and try again." :
        "We couldn’t start Stripe Checkout. Please try again.");
      submitting.current = false;
      setBusy(false);
    }
  }

  return (
    <ScrollReveal as="form" className="funding-form" onSubmit={submit} aria-labelledby="funding-form-title">
      <span className="funding-form-icon"><FontAwesomeIcon icon={faHeart} aria-hidden="true" /></span>
      <h3 id="funding-form-title">Give Fund</h3>
      <p className="funding-muted">{checkout?.live === true ? "Choose a contribution in USD. Live payments charge real money." : checkout?.live === false ? "Choose a test contribution in USD. No real money will be charged." : "Contribution amounts are in USD."}</p>
      <fieldset disabled={busy || !checkout} className="min-w-0">
        <legend className="auth-label">Contribution amount (USD)</legend>
        <div className="funding-amounts">
          {presets.map((preset) => (
            <label key={preset} className="funding-amount-option">
              <input type="radio" className="sr-only" name="funding-preset" value={preset}
                disabled={!inRange(amountInMinorUnits(preset))} checked={selected === preset}
                onChange={() => { select(preset); setError(""); }} />
              <span>${preset}</span>
            </label>
          ))}
          <label className="funding-amount-option funding-custom-option">
            <input type="radio" className="sr-only" name="funding-preset" value="custom" checked={selected === "custom"}
              onChange={() => { select("custom"); setError(""); }} />
            <span>Custom amount</span>
          </label>
        </div>
        {selected === "custom" && checkout && (
          <div className="mt-3">
            <label className="auth-label" htmlFor="funding-amount">Custom amount (USD)</label>
            <input id="funding-amount" className="input auth-control" type="text" inputMode="decimal" maxLength={9}
              value={custom} onChange={(event) => { setCustom(event.target.value); setError(""); }}
              aria-describedby="funding-limits" />
          </div>
        )}
        {Number.isSafeInteger(checkout?.minMinor) && <p id="funding-limits" className="mt-3 text-sm funding-muted">
          {formatFunding(checkout.minMinor, currency)} to {formatFunding(checkout.maxMinor, currency)}.
        </p>}
      </fieldset>
      <p className="funding-summary" aria-live="polite">
        <span>Selected contribution</span><strong>{allowed ? formatFunding(minor, currency) : "—"}</strong>
      </p>
      <button type="submit" className="btn btn-primary funding-submit" disabled={busy || !checkout?.available} aria-busy={busy}>
        {busy ? <LoadingSpinner label="Opening Stripe Checkout" /> : (
          <><FontAwesomeIcon icon={faLock} aria-hidden="true" /><span>Continue to Payment</span><FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></>
        )}
      </button>
      {error && <p className="auth-error" role="alert">{error}</p>}
      {loading ? <LoadingSpinner label="Loading contribution options" /> : !checkout?.available && (
        <p className="funding-muted text-sm" role="status">Stripe checkout is currently unavailable.</p>
      )}
      <p className="funding-stripe-note"><FontAwesomeIcon icon={faStripe} aria-label="Stripe" /><span>Test mode. No real money is charged.</span></p>
      <p className="funding-muted text-xs">Signed-in users can see your display name, amount, and date after payment is verified.</p>
    </ScrollReveal>
  );
}
