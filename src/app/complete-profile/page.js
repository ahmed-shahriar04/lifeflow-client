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
  const { name, email, image, bloodGroup, district, upazila, donorSearchVisible, role, status } = session.user;
  if (status !== "active") redirect("/login?reason=blocked");
  if (hasProfile(session.user)) redirect(next);
  const avatar = isAvatarUrl(image, true) ? image : undefined;

  return (
    <AuthShell mode="complete" title="Complete your profile."
      description="Add the remaining information to finish setting up your account." footer={<LogoutButton />}>
      <ProfileForm profile={{ name, email, avatar, bloodGroup, district, upazila, donorSearchVisible, role }} next={next} />
    </AuthShell>
  );
}
