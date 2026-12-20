import Link from "next/link";
import { redirect } from "next/navigation";
import { hasFundingPreview } from "@/lib/funding-preview";
import { requireSession } from "@/lib/auth-session";
import PaymentResult from "@/components/funding/PaymentResult";

export const metadata = { title: "Funding payment status", robots: { index: false, follow: false } };
export const instant = false;

export default async function FundingSuccessPage({ searchParams }) {
  if (!hasFundingPreview()) redirect("/funding");
  const supplied = (await searchParams).session_id;
  const sessionId = typeof supplied === "string" && supplied.length <= 255 && /^cs_test_[a-zA-Z0-9]+$/.test(supplied) ? supplied : null;
  await requireSession("/funding/success" + (sessionId ? "?session_id=" + encodeURIComponent(sessionId) : ""));

  return <section className="public-container public-section">
    <div className="max-w-2xl rounded-box border border-base-300 bg-base-200 p-6 sm:p-8">
      <h1 className="public-heading">Funding payment status</h1>
      {sessionId ? <PaymentResult sessionId={sessionId} /> :
        <p className="mt-4 auth-error" role="alert">The Checkout Session reference is missing or invalid.</p>}
      <Link href="/funding" className="btn btn-primary mt-6">Return to funding</Link>
    </div>
  </section>;
}
