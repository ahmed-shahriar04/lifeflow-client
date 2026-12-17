import { notFound } from "next/navigation";
import { requireSession } from "@/lib/auth-session";
import ProfileSummary from "@/components/auth/ProfileSummary";

const sections = {
  profile: { title: "Profile", roles: [] },
  "my-donation-requests": { title: "My donation requests", roles: ["donor"] },
  "create-donation-request": { title: "Create donation request", roles: ["donor"] },
  "all-users": { title: "All users", roles: ["admin"] },
  "all-blood-donation-request": { title: "All blood donation requests", roles: ["admin", "volunteer"] },
};

export const instant = false;

export default async function DashboardSection({ params }) {
  const { section } = await params;
  if (!Object.hasOwn(sections, section)) notFound();
  const { title, roles } = sections[section];
  await requireSession("/dashboard/" + section, roles);

  return (
    <div className="space-y-5">
      <h1 className="text-3xl font-extrabold">{title}</h1>
      {section === "profile" ? <ProfileSummary /> : <p className="text-secondary">This section is in development.</p>}
    </div>
  );
}
