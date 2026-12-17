import DonorOverview from "@/components/dashboard/DonorOverview";
import StaffOverview from "@/components/dashboard/StaffOverview";
import { requireSession } from "@/lib/auth-session";

export const instant = false;

export default async function DashboardPage({ searchParams }) {
  const user = await requireSession("/dashboard");
  const restricted = (await searchParams).reason === "access";
  return (
    <div className="space-y-5">
      <h1 className="break-words text-3xl font-extrabold">Welcome, {user.name}</h1>
      {restricted && <p role="alert" className="auth-error">You do not have access to that dashboard page.</p>}
      {user.role === "donor" ? (
        <>
          <p className="max-w-xl text-secondary">Track the requests you created and see where they stand.</p>
          <DonorOverview />
        </>
      ) : <StaffOverview user={{ name: user.name, email: user.email, image: user.image, role: user.role }} />}
    </div>
  );
}
