import { landingFont } from "@/components/home/landing-font";
import DashboardMotion from "@/components/dashboard/DashboardMotion";
import "./dashboard.css";
import { Suspense } from "react";
import { getSession } from "@/lib/auth-session";
import DashboardSidebar from "@/components/dashboard/DashboardSidebar";
import LoadingSpinner from "@/components/ui/LoadingSpinner";

export const metadata = { title: "Dashboard", robots: { index: false, follow: false } };

async function Sidebar() {
  const session = await getSession();
  if (session?.user.status !== "active") return null;
  const { name, image, role, demo } = session.user;
  return <DashboardSidebar user={{ name, image, role, demo }} />;
}

export default function DashboardLayout({ children }) {
  return (
    <div className={`dashboard-shell grid min-h-dvh w-full ${landingFont.variable}`}>
      <a href="#dashboard-content" className="sr-only focus:not-sr-only focus:absolute focus:z-30 focus:bg-base-200 focus:p-3">Skip to content</a>
      <Suspense fallback={<div className="dashboard-sidebar hidden border-r border-base-300 bg-base-200" />}><Sidebar /></Suspense>
      <main id="dashboard-content" tabIndex={-1} className="dashboard-main min-w-0 px-4 pt-6 pb-20 sm:px-6 lg:px-8">
        <div className="mx-auto w-full max-w-6xl">
          <Suspense fallback={<LoadingSpinner label="Loading dashboard" />}><DashboardMotion>{children}</DashboardMotion></Suspense>
        </div>
      </main>
    </div>
  );
}
