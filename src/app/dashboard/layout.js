import Link from "next/link";
import Logo from "@/components/brand/Logo";
import Container from "@/components/ui/Container";
import ThemeToggle from "@/components/ui/ThemeToggle";

export const metadata = { title: "Dashboard" };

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
        </nav>
      </aside>
      <main className="min-w-0 py-2">{children}</main>
    </Container>
  );
}
