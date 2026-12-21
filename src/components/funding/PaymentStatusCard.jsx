import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faCheck, faClock, faCreditCard, faRotateLeft, faTriangleExclamation, faXmark } from "@fortawesome/free-solid-svg-icons";
import "./payment-status.css";

const states = {
  checking: ["Checking your payment", faCreditCard],
  paid: ["Contribution confirmed", faCheck],
  pending: ["Payment verification pending", faClock],
  failed: ["Payment unsuccessful", faXmark],
  expired: ["Checkout session expired", faClock],
  canceled: ["Checkout canceled", faXmark],
  refunded: ["Contribution refunded", faRotateLeft],
  error: ["Payment status unavailable", faTriangleExclamation],
};

export default function PaymentStatusCard({ state, description, amount, onRetry }) {
  const [title, icon] = states[state] ?? states.error;
  return (
    <section className="payment-status public-container" aria-labelledby="payment-status-title">
      <div className="payment-status-card" data-state={state}>
        <div className="payment-status-content" role="status" aria-live="polite" aria-atomic="true">
          <span className="payment-status-icon"><FontAwesomeIcon icon={icon} aria-hidden="true" /></span>
          <h1 id="payment-status-title">{title}</h1>
          <p>{description}</p>
          {amount && <dl className="payment-status-amount"><dt>Contribution amount</dt><dd>{amount}</dd></dl>}
          {state === "checking" && <span className="loading loading-spinner mt-4 motion-reduce:hidden" aria-hidden="true" />}
        </div>
        <div className="payment-status-actions">
          <Link href="/funding" className="btn btn-primary">
            <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" /> Return to funding
          </Link>
          {onRetry && <button type="button" className="btn btn-ghost" onClick={onRetry}>Check again</button>}
        </div>
      </div>
    </section>
  );
}
