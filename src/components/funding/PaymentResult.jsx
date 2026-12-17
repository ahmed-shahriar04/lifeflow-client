"use client";

import { useEffect, useState } from "react";
import { authenticatedRequest } from "@/lib/auth-client";
import { formatFunding } from "@/lib/funding";
import Button from "@/components/ui/Button";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

const messages = {
  pending: "Your contribution is still being verified. It will appear in funding history after Stripe confirms it.",
  paid: "Your test contribution was verified and added to the funding history.",
  failed: "Stripe did not complete this test payment.",
  expired: "This Checkout Session expired before payment was verified.",
  refunded: "This test contribution was refunded.",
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

  if (!result) return <LoadingSpinner label="Checking your payment" />;
  const status = result.data?.paymentStatus;
  return (
    <div className="mt-4 space-y-3">
      {result.error ? <p role="alert" className="auth-error">{result.error}</p> : (
        <div role="status">
          <p className="font-semibold capitalize">{status}</p>
          <p className="mt-1 text-sm text-secondary">{messages[status]}</p>
          <p className="mt-1 text-sm font-semibold">{formatFunding(result.data.amountMinor, result.data.currency)}</p>
        </div>
      )}
      {(result.error || status === "pending") && <Button variant="outline" onClick={() => {
        setResult(null);
        setGeneration((current) => current + 1);
      }}>Check again</Button>}
    </div>
  );
}
