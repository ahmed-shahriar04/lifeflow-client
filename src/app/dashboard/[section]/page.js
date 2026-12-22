import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth-session";
import ProfileSummary from "@/components/auth/ProfileSummary";
import DonationForm from "@/components/donations/DonationForm";
import DonationTable from "@/components/donations/DonationTable";
import VolunteerApplication from "@/components/dashboard/volunteers/VolunteerApplication";
import AdminApplications from "@/components/dashboard/volunteers/AdminApplications";
import StaffFundingHistory from "@/components/funding/StaffFundingHistory";
import AdminUsers from "@/components/dashboard/AdminUsers";

const sections = {
  "volunteer-application": { title: "Become a LifeFlow Volunteer.", roles: ["donor", "volunteer"],
    description: "Take the next step in supporting your community and helping people connect with blood donors." },
  "volunteer-applications": { title: "Volunteer Applications", roles: ["admin"] },
  profile: { title: "Profile", roles: [] },
  "donation-history": { title: "My donation history", roles: ["donor"],
    description: "Track the donation requests you accepted and see their current status." },
  "my-donation-requests": { title: "My donation requests", roles: ["donor"] },
  "create-donation-request": { title: "Create donation request", roles: ["donor", "volunteer", "admin"] },
  "funding-history": { title: "Funding history", roles: ["admin", "volunteer"] },
  "all-users": { title: "All users", roles: ["admin"] },
  "all-blood-donation-request": { title: "All blood donation requests", roles: ["admin", "volunteer"] },
};

export const instant = false;

export default async function DashboardSection({ params }) {
  const { section } = await params;
  if (!Object.hasOwn(sections, section)) notFound();
  const { title, roles, description } = sections[section];
  const user = await requireSession("/dashboard/" + section, roles);
  const content = {
    "volunteer-application": <VolunteerApplication />,
    "volunteer-applications": <AdminApplications />,
    profile: <ProfileSummary />,
    "donation-history": <DonationTable mode="assigned" />,
    "my-donation-requests": <DonationTable mode="mine" />,
    "create-donation-request": <DonationForm requester={{ name: user.name, email: user.email }} />,
    "all-blood-donation-request": <DonationTable mode="manage" preview={user.role === "admin"} />,
    "funding-history": <StaffFundingHistory />,
    "all-users": <AdminUsers />,
  };

  return (
    <div className="space-y-5">
      <header className="dashboard-welcome"><div><p className="dashboard-kicker">{user.role} workspace</p><h1>{title}</h1>{description && <p>{description}</p>}</div></header>
      {content[section]}
    </div>
  );
}
