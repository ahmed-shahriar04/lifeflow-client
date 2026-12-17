import Link from "next/link";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import ProfileForm from "@/components/auth/ProfileForm";
import { googleEnabled } from "@/lib/auth";
import { safeReturnTo } from "@/lib/auth-input";
import { getSession } from "@/lib/auth-session";

export const metadata = { title: "Create account" };

export const instant = false;

export default async function RegisterPage({ searchParams }) {
  if (await getSession()) redirect("/dashboard");
  const next = safeReturnTo((await searchParams).next);

  return (
    <AuthShell mode="register" next={next} title="Join LifeFlow." description="Create your account and start making a difference."
      footer={<>Already have an account? <Link className="link font-semibold" href={"/login?next=" + encodeURIComponent(next)}>Log in.</Link></>}>
      <ProfileForm register google={googleEnabled()} next={next} />
    </AuthShell>
  );
}
