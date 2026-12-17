import { Suspense } from "react";
import { getSession } from "@/lib/auth-session";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";

export const metadata = { title: "Dashboard" };

async function Sidebar() {
  const session = await getSession();
  if (session?.user.status !== "active") return null;
  const { name, image, role } = session.user;
  return <DashboardSidebar user={{ name, image, role }} />;
}

export default function DashboardLayout({ children }) {
  return (
    <div className="grid min-h-dvh w-full lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <Suspense fallback={<div className="hidden border-r border-base-300 bg-base-200 lg:block" />}><Sidebar /></Suspense>
      <main className="min-w-0 px-4 py-6 sm:px-6 lg:px-8">{children}</main>
    </div>
  );
}
