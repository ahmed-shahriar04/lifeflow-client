import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth-session";
import ProfileSummary from "@/components/auth/ProfileSummary";
import DonationForm from "@/components/donations/DonationForm";
import DonationTable from "@/components/donations/DonationTable";
import AdminUsers from "@/components/dashboard/AdminUsers";

const sections = {
  profile: { title: "Profile", roles: [] },
  "my-donation-requests": { title: "My donation requests", roles: ["donor"] },
  "create-donation-request": { title: "Create donation request", roles: ["donor"] },
  "all-users": { title: "All users", roles: ["admin"] },
  "all-blood-donation-request": { title: "All blood donation requests", roles: ["admin", "volunteer"] },
};

export const instant = false;

export default async function DashboardSection({ params }) {
  const { section } = await params;
  if (!Object.hasOwn(sections, section)) notFound();
  const { title, roles } = sections[section];
  const user = await requireSession("/dashboard/" + section, roles);
  const content = {
    profile: <ProfileSummary />,
    "my-donation-requests": <DonationTable mode="mine" />,
    "create-donation-request": <DonationForm requester={{ name: user.name, email: user.email }} />,
    "all-blood-donation-request": <DonationTable mode="manage" />,
    "all-users": <AdminUsers />,
  };

  return (
    <div className="space-y-5">
      <header className="dashboard-welcome"><div><p className="dashboard-kicker">{user.role} workspace</p><h1>{title}</h1></div></header>
      {content[section]}
    </div>
  );
}
