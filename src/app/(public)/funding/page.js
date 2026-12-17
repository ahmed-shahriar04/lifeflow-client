import FundingPanel from "@/components/funding/FundingPanel";
import { requireSession } from "@/lib/auth-session";

export const metadata = { title: "Funding" };
export const instant = false;

export default async function FundingPage() {
  await requireSession("/funding");
  return <section className="public-container public-section">
    <h1 className="public-heading">Funding</h1>
    <p className="mt-3 max-w-xl text-secondary">Support LifeFlow with a test contribution through Stripe Hosted Checkout.</p>
    <FundingPanel />
  </section>;
}
