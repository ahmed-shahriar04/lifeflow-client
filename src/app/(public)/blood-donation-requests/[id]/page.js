import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth-session";
import DonationDetails from "@/components/donations/DonationDetails";

export const metadata = { title: "Donation Request Details", robots: { index: false, follow: false } };
export const instant = false;

export default async function RequestDetailsPage({ params, searchParams }) {
  const { id } = await params;
  const user = await requireSession("/blood-donation-requests/" + encodeURIComponent(id));
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();
  const { saved } = await searchParams;

  return (
    <section className="public-container public-section">
      <DonationDetails id={id} user={{ name: user.name, email: user.email, donorGroup: user.role === "donor" ? user.bloodGroup : undefined }}
        saved={saved === "created" || saved === "updated" ? saved : undefined} />
    </section>
  );
}
