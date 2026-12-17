import LogoutButton from "@/components/auth/LogoutButton";
import { requireSession } from "@/lib/auth-session";

export const instant = false;

export default async function DashboardPage({ searchParams }) {
  const user = await requireSession("/dashboard");
  const restricted = (await searchParams).reason === "access";
  return (
    <div className="space-y-5">
      <h1 className="break-words text-3xl font-extrabold">Welcome, {user.name}</h1>
      {restricted && <p role="alert" className="auth-error">You do not have access to that dashboard page.</p>}
      <p className="max-w-xl text-secondary">You are signed in as a {user.role}. Your LifeFlow profile is ready.</p>
      <LogoutButton />
    </div>
  );
}
