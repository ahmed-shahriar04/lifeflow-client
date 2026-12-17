import PublicShell from "@/components/layout/PublicShell";
import { requireSession } from "@/lib/auth-session";

export const metadata = { title: "Donation Request Details" };
export const instant = false;

export default async function RequestDetailsPage({ params }) {
  const { id } = await params;
  await requireSession("/blood-donation-requests/" + encodeURIComponent(id));
  return <PublicShell title="Donation Request Details" href="/blood-donation-requests" label="See all requests">
    Individual requests will appear here when the request directory is available.
  </PublicShell>;
}
