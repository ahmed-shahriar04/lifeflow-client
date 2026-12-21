import Link from "next/link";
import AuthShell from "@/components/auth/AuthShell";
import LoginForm from "@/components/auth/LoginForm";
import LogoutButton from "@/components/auth/LogoutButton";
import { googleEnabled } from "@/lib/auth";
import { workspaceMismatch } from "@/lib/workspace-login";
import { safeReturnTo } from "@/lib/auth-input";
import { getSession } from "@/lib/auth-session";
import { redirect } from "next/navigation";

export const metadata = { title: "Sign in" };

export const instant = false;

export default async function LoginPage({ searchParams }) {
  const query = await searchParams;
  const next = safeReturnTo(query.next);
  const initialRole = query.workspace === "volunteer" ? "volunteer" : "donor";
  const session = await getSession();
  const blocked = session && (session.user.status !== "active" ||
    !["donor", "volunteer", "admin"].includes(session.user.role));

  if (session && !blocked) redirect(next);

  return (
    <AuthShell mode="login" next={next} title="Welcome back." description="Log in to continue your journey."
      footer={blocked ? undefined : <>New to LifeFlow? <Link className="link font-semibold" href={"/register?next=" + encodeURIComponent(next)}>Join as a Donor.</Link></>}>
      {blocked ? (
        <div className="space-y-4">
          <p role="alert" className="auth-error">This account cannot access LifeFlow.</p>
          <LogoutButton />
        </div>
      ) : (
        <>
          {query.reason === "oauth" && (
            <p role="alert" className="auth-error mb-4">{workspaceMismatch(query.error) ||
              "Google sign-in did not complete. Try again or sign in with email."}</p>
          )}
          <LoginForm key={initialRole} next={next} google={googleEnabled()} initialRole={initialRole} />
        </>
      )}
    </AuthShell>
  );
}
