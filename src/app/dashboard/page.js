import UserAvatar from "@/components/auth/UserAvatar";
import Link from "next/link";
import { VolunteerStatistics } from "@/components/dashboard/volunteers/VolunteerOverview";
import DonorOverview from "@/components/dashboard/DonorOverview";
import StaffOverview, { StaffManagementLinks } from "@/components/dashboard/StaffOverview";
import { requireSession } from "@/lib/auth-session";

export const instant = false;

export default async function DashboardPage({ searchParams }) {
  const user = await requireSession("/dashboard");
  const restricted = (await searchParams).reason === "access";
  return (
    <div className="admin-dashboard-home space-y-5">
      <header className={user.role === "donor" ? "dashboard-welcome donor-welcome" : "dashboard-welcome"}>
        <div>
          <p className="dashboard-kicker">{user.role} workspace</p>
          <h1 className="wrap-anywhere">Welcome, {user.name}</h1>
          <p>{user.role === "donor" ? "Track your requests and see where they stand." : "Review donation activity and manage your workspace."}</p>
          {user.role === "donor" ? (
            <div className="staff-management-links flex flex-wrap gap-2">
              <Link href="/dashboard/create-donation-request" className="btn btn-primary">Create Donation Request</Link>
              <Link href="/search" className="btn btn-outline">Search Donors</Link>
            </div>
          ) : <StaffManagementLinks admin={user.role === "admin"} />}
        </div>
        {user.role === "donor" && <Link href="/dashboard/profile" className="donor-hero-profile" aria-label="My Profile">
          <UserAvatar image={user.image} name={user.name} size={52} />
          <span className="donor-hero-group">{user.bloodGroup}</span>
        </Link>}
      </header>
      {restricted && <p role="alert" className="auth-error">You do not have access to that dashboard page.</p>}
      {user.role === "donor" ? <DonorOverview /> : <StaffOverview user={{ name: user.name, email: user.email, image: user.image, role: user.role }} />}
      {user.role === "admin" && <VolunteerStatistics />}
    </div>
  );
}
