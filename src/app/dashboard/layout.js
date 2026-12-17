import { Suspense } from "react";
import { getSession } from "@/lib/auth-session";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export const metadata = { title: "Dashboard", robots: { index: false, follow: false } };

async function Sidebar() {
  const session = await getSession();
  if (session?.user.status !== "active") return null;
  const { name, image, role } = session.user;
  return <DashboardSidebar user={{ name, image, role }} />;
}

export default function DashboardLayout({ children }) {
  return (
    <div className="grid min-h-dvh w-full lg:grid-cols-[16.5rem_minmax(0,1fr)]">
      <a href="#dashboard-content" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-base-200 focus:p-3">Skip to content</a>
      <Suspense fallback={<div className="hidden border-r border-base-300 bg-base-200 lg:block" />}><Sidebar /></Suspense>
      <main id="dashboard-content" tabIndex={-1} className="min-w-0 px-4 pt-6 pb-20 sm:px-6 lg:px-8">
        <Suspense fallback={<LoadingSpinner label="Loading dashboard" />}>{children}</Suspense>
      </main>
    </div>
  );
}
