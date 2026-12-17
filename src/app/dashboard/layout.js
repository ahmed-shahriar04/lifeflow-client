import Link from "next/link";
import { Suspense } from "react";
import Logo from "@/components/brand/Logo";
import Container from "@/components/ui/Container";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { getSession } from "@/lib/auth-session";

export const metadata = { title: "Dashboard" };

async function DonationNavigation() {
  const session = await getSession();
  if (session?.user.status !== "active") return null;
  if (session.user.role === "donor") {
    return <>
      <Link className="link" href="/dashboard/my-donation-requests">My Donation Requests</Link>
      <Link className="link" href="/dashboard/create-donation-request">Create Donation Request</Link>
    </>;
  }
  if (session.user.role === "admin" || session.user.role === "volunteer") {
    return <Link className="link" href="/dashboard/all-blood-donation-request">All Blood Donation Requests</Link>;
  }
  return null;
}

export default function DashboardLayout({ children }) {
  return (
    <Container className="grid min-h-screen gap-8 py-6 md:grid-cols-[12rem_1fr]">
      <aside className="flex flex-col gap-6 border-b border-base-300 pb-5 md:border-b-0 md:border-r md:pr-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Link href="/" aria-label="LifeFlow home"><Logo /></Link>
          <ThemeToggle />
        </div>
        <nav aria-label="Dashboard" className="flex flex-wrap gap-4 text-sm font-semibold md:flex-col">
          <Link className="link" href="/dashboard">Overview</Link>
          <Link className="link" href="/dashboard/profile">Profile</Link>
          <Suspense><DonationNavigation /></Suspense>
        </nav>
      </aside>
      <main className="min-w-0 py-2">{children}</main>
    </Container>
  );
}
