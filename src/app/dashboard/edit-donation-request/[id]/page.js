import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth-session";
import EditDonation from "@/components/donations/EditDonation";

export const metadata = { title: "Edit Donation Request" };
export const instant = false;

export default async function EditRequestPage({ params }) {
  const { id } = await params;
  await requireSession("/dashboard/edit-donation-request/" + encodeURIComponent(id), ["donor", "admin"]);
  if (!/^[a-f\d]{24}$/i.test(id)) notFound();

  return (
    <section>
      <h1 className="mb-5 text-3xl font-extrabold">Edit donation request</h1>
      <EditDonation id={id} />
    </section>
  );
}
