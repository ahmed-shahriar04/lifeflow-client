import Link from "next/link";
import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import ProfileForm from "@/components/auth/ProfileForm";
import { getSession } from "@/lib/auth-session";

export const metadata = { title: "Create account" };

export const instant = false;

export default async function RegisterPage() {
  if (await getSession()) redirect("/dashboard");

  return (
    <AuthShell title="Become a donor" description="Create your account and tell us where you can donate."
      footer={<Link className="link font-semibold" href="/login">Already have an account? Sign in</Link>}>
      <ProfileForm register />
    </AuthShell>
  );
}
