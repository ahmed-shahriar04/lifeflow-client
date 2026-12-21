import PaymentStatusCard from "@/components/funding/PaymentStatusCard";
import { requireSession } from "@/lib/auth-session";
import PaymentResult from "@/components/funding/PaymentResult";

export const metadata = { title: "Funding payment status", robots: { index: false, follow: false } };
export const instant = false;

export default async function FundingSuccessPage({ searchParams }) {
  const supplied = (await searchParams).session_id;
  const sessionId = typeof supplied === "string" && supplied.length <= 255 && /^cs_(?:test|live)_[a-zA-Z0-9]+$/.test(supplied) ? supplied : null;
  await requireSession("/funding/success" + (sessionId ? "?session_id=" + encodeURIComponent(sessionId) : ""));

  return sessionId ? <PaymentResult sessionId={sessionId} /> :
    <PaymentStatusCard state="error" description="The Checkout Session reference is missing or invalid." />;
}
