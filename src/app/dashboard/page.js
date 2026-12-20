import UserAvatar from "@/components/auth/UserAvatar";
import { VolunteerPromotion, VolunteerStatistics } from "@/components/dashboard/volunteers/VolunteerOverview";
import DonorOverview from "@/components/dashboard/DonorOverview";
import StaffOverview from "@/components/dashboard/StaffOverview";
import { hasFundingPreview } from "@/lib/funding-preview";
import { requireSession } from "@/lib/auth-session";

export const instant = false;

export default async function DashboardPage({ searchParams }) {
  const user = await requireSession("/dashboard");
  const restricted = (await searchParams).reason === "access";
  return (
    <div className="space-y-5">
      <header className="dashboard-welcome">
        <div>
          <p className="dashboard-kicker">{user.role} workspace</p>
          <h1 className="wrap-anywhere">Welcome, {user.name}</h1>
          <p>{user.role === "donor" ? "Track your requests and see where they stand." : "Review donation activity and manage your workspace."}</p>
        </div>
        {user.role === "donor" && <div className="flex items-center gap-3">
          <UserAvatar image={user.image} name={user.name} size={52} />
          <span className="badge badge-outline">{user.bloodGroup}</span>
        </div>}
      </header>
      {restricted && <p role="alert" className="auth-error">You do not have access to that dashboard page.</p>}
      {user.role === "donor" ? (
        <>
          <VolunteerPromotion />
          <DonorOverview />
        </>
      ) : <StaffOverview fundingPreview={hasFundingPreview()} user={{ name: user.name, email: user.email, image: user.image, role: user.role }} />}
      {user.role === "admin" && <VolunteerStatistics />}
    </div>
  );
}
