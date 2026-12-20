import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import LogoutButton from "@/components/auth/LogoutButton";
import { getSession } from "@/lib/auth-session";
import { hasProfile } from "@/lib/auth-input";

export const instant = false;
export const metadata = { title: "Admin Login", robots: { index: false, follow: false } };

export default async function AdminLoginPage() {
  const session = await getSession();
  if (session?.user.role === "admin" && session.user.status === "active") {
    redirect(hasProfile(session.user) ? "/dashboard" : "/complete-profile");
  }

  return (
    <AuthShell mode="admin" title="Admin Login" description="Sign in with your LifeFlow administrator account.">
      {session ? (
        <div className="space-y-4">
          <p role="alert" className="auth-error">This account cannot access the admin workspace. Sign out to use another account.</p>
          <LogoutButton destination="/admin" />
        </div>
      ) : <LoginForm next="/dashboard" admin />}
    </AuthShell>
  );
}
