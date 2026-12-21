"use client";

import Link from "next/link";
import { useTransition } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHouse, faRotateRight, faTriangleExclamation } from "@fortawesome/free-solid-svg-icons";
import Button from "@/components/ui/Button";
import "./route-error.css";

export default function RouteError({ error, retry, unstable_retry }) {
  const [pending, startTransition] = useTransition();
  const reference = /^[a-zA-Z0-9_-]{1,32}$/.test(error?.digest ?? "") ? error.digest : null;
  const retryRoute = retry ?? unstable_retry;

  function tryAgain() {
    if (retryRoute) startTransition(() => retryRoute());
    else window.location.reload();
  }

  return (
    <section className="route-error" aria-labelledby="route-error-title">
      <div className="route-error-panel">
        <div className="route-error-emblem" aria-hidden="true">
          <span className="route-error-ring" />
          <span className="route-error-icon"><FontAwesomeIcon icon={faTriangleExclamation} /></span>
        </div>
        <h1 id="route-error-title">This page didn’t load</h1>
        <p role="status">{pending ? "Retrying this page…" : "Try again to continue where you left off."}</p>
        <div className="route-error-actions">
          <Button onClick={tryAgain} loading={pending}>
            {!pending && <FontAwesomeIcon icon={faRotateRight} aria-hidden="true" />} Try again
          </Button>
          <Link href="/" className="btn btn-outline"><FontAwesomeIcon icon={faHouse} aria-hidden="true" /> Home</Link>
        </div>
        {reference && <small className="route-error-reference">Error reference {reference}</small>}
      </div>
    </section>
  );
}
