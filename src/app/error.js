"use client";

import Link from "next/link";
import Button from "@/components/ui/Button";

export default function RouteError({ retry, unstable_retry, reset }) {
  return (
    <section className="public-container public-section">
      <div className="max-w-xl rounded-box border border-base-300 bg-base-200 p-5 sm:p-8">
        <h1 className="public-heading">This page could not load</h1>
        <p role="alert" className="mt-3 text-secondary">Try loading the page again, or return to the homepage.</p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button onClick={retry ?? unstable_retry ?? reset}>Try again</Button>
          <Link href="/" className="btn btn-outline">Go to homepage</Link>
        </div>
      </div>
    </section>
  );
}
