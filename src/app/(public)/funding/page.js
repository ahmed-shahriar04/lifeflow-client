import PublicShell from "@/components/layout/PublicShell";
import { requireSession } from "@/lib/auth-session";

export const metadata = { title: "Funding" };
export const instant = false;

export default async function FundingPage() {
  await requireSession("/funding");
  return <PublicShell title="Funding" href="/dashboard" label="Go to dashboard">
    Funding history and contributions will be available here when payments are ready.
  </PublicShell>;
}
