import { redirect } from "next/navigation";
import AuthShell from "@/components/auth/AuthShell";
import ProfileForm from "@/components/auth/ProfileForm";
import LogoutButton from "@/components/auth/LogoutButton";
import { getSession } from "@/lib/auth-session";
import { hasProfile, isAvatarUrl, safeReturnTo } from "@/lib/auth-input";

export const metadata = { title: "Complete your profile", robots: { index: false, follow: false } };

export const instant = false;

export default async function CompleteProfilePage({ searchParams }) {
  const next = safeReturnTo((await searchParams).next);
  const session = await getSession();
  if (!session) redirect("/login?next=" + encodeURIComponent(next));
  if (session.user.status !== "active") redirect("/login?reason=blocked");
  if (hasProfile(session.user)) redirect(next);

  return (
    <AuthShell title="Complete your donor profile"
      description="Provide your blood group and location to access donation features." footer={<LogoutButton />}>
      <ProfileForm hasAvatar={isAvatarUrl(session.user.image, true)} next={next} />
    </AuthShell>
  );
}
