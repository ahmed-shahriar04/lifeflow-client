"use client";

import { useEffect, useState } from "react";
import { authenticatedRequest } from "@/lib/auth-client";
import { formatFunding } from "@/lib/funding";
import PaymentStatusCard from "./PaymentStatusCard";

const messages = {
  pending: "Your contribution is still being verified. It will appear in funding history after Stripe confirms it.",
  paid: "Your contribution was verified and added to the funding history.",
  failed: "Stripe did not complete this payment.",
  expired: "This Checkout Session expired before payment was verified.",
  refunded: "This contribution was refunded.",
};

export default function PaymentResult({ sessionId }) {
  const [result, setResult] = useState(null);
  const [generation, setGeneration] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let timer;
    let checks = 0;

    async function check() {
      try {
        const data = await authenticatedRequest("/fundings/checkout/" + sessionId, { signal: controller.signal });
        if (controller.signal.aborted) return;
        setResult({ data });
        if (data.paymentStatus === "pending" && ++checks < 5) timer = setTimeout(check, 2500);
      } catch (error) {
        if (!controller.signal.aborted) setResult({ error: error.message });
      }
    }

    check();
    return () => { controller.abort(); clearTimeout(timer); };
  }, [sessionId, generation]);

  if (!result) {
    return <PaymentStatusCard state="checking" description="Waiting for the latest payment status from LifeFlow." />;
  }

  const status = result.data?.paymentStatus;
  function retry() {
    setResult(null);
    setGeneration((current) => current + 1);
  }

  return <PaymentStatusCard
    state={status ?? "error"}
    description={result.error ?? messages[status]}
    amount={result.data ? formatFunding(result.data.amountMinor, result.data.currency) : null}
    onRetry={result.error || status === "pending" ? retry : undefined}
  />;
}
