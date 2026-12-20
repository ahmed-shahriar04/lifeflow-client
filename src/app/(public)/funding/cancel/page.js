import PublicShell from "@/components/layout/PublicShell";
import { redirect } from "next/navigation";
import { hasFundingPreview } from "@/lib/funding-preview";
import { requireSession } from "@/lib/auth-session";

export const metadata = { title: "Checkout canceled", robots: { index: false, follow: false } };
export const instant = false;

export default async function FundingCancelPage() {
  if (!hasFundingPreview()) redirect("/funding");
  await requireSession("/funding/cancel");
  return <PublicShell title="Checkout canceled" href="/funding" label="Return to funding">
    You can return to funding and start a new test contribution. Verified payments appear in funding history.
  </PublicShell>;
}
