import PaymentStatusCard from "@/components/funding/PaymentStatusCard";
import { requireSession } from "@/lib/auth-session";

export const metadata = { title: "Checkout canceled", robots: { index: false, follow: false } };
export const instant = false;

export default async function FundingCancelPage() {
  await requireSession("/funding/cancel");
  return <PaymentStatusCard state="canceled" description="You can return to funding and start a new contribution." />;
}
