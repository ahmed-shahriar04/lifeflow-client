"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHouse, faUser, faList, faPlus, faMagnifyingGlass, faHandHoldingHeart, faBars, faXmark, faArrowUpRightFromSquare } from "@fortawesome/free-solid-svg-icons";
import { authClient } from "@/lib/auth-client";
import { applicationPath, managementPath } from "./volunteers/applications";
import { useVolunteerStatistics } from "./volunteers/VolunteerOverview";
import Logo from "@/components/brand/Logo";
import LogoutButton from "@/components/auth/LogoutButton";
import UserAvatar from "@/components/auth/UserAvatar";
import ThemeToggle from "@/components/ui/ThemeToggle";

const overview = ["/dashboard", "Dashboard Overview", faHouse];
const profile = ["/dashboard/profile", "My Profile", faUser];
const volunteerPrograms = [managementPath, "Volunteer Applications", faHandHoldingHeart];
const createRequest = ["/dashboard/create-donation-request", "Create Donation Request", faPlus];
const donor = [
  [applicationPath, "Volunteer Application", faHandHoldingHeart],
  ["/dashboard/my-donation-requests", "My Donation Requests", faList],
  ["/dashboard/donation-history", "My Donation History", faHandHoldingHeart],
  createRequest,
  ["/search", "Search Donors", faMagnifyingGlass],
];
const management = ["/dashboard/all-blood-donation-request", "All Blood Donation Requests", faList];
const admin = ["/dashboard/all-users", "All Users", faUser];
const staffFunding = ["/dashboard/funding-history", "Funding History", faHandHoldingHeart];
const funding = ["/funding", "Funding", faHandHoldingHeart];

function SidebarContent({ user, pending, onNavigate }) {
  const pathname = usePathname();
  const links = [overview, ...(user.role === "donor" ? donor : [
    ...(user.role === "admin" ? [admin, volunteerPrograms] : []), management, createRequest,
  ]), profile, user.role === "donor" ? funding : staffFunding];
  return (
    <>
      <div className="dashboard-sidebar-brand flex items-center justify-between gap-2">
        <Link href="/" aria-label="LifeFlow home" onClick={onNavigate}><Logo /></Link>
        {onNavigate && <button type="button" aria-label="Close dashboard menu" className="btn btn-ghost btn-square"
          onClick={onNavigate}><FontAwesomeIcon icon={faXmark} /></button>}
      </div>
      <div className="dashboard-identity my-4 flex items-center gap-3 p-3">
        <UserAvatar image={user.image} name={user.name} size={40} />
        <div className="min-w-0">
          <p className="line-clamp-2 wrap-anywhere text-sm font-bold" title={user.name}>{user.name}</p>
          <p className="dashboard-sidebar-label text-xs capitalize">{user.role} workspace</p>
          {user.demo && <span data-fixture-label className="dashboard-sidebar-label text-xs">Demo account</span>}
        </div>
      </div>
      <nav aria-label="Dashboard navigation" className="space-y-1">
        {links.map(([href, label, icon]) => {
          const current = pathname === href ||
            (href === "/dashboard/my-donation-requests" && pathname.startsWith("/dashboard/edit-donation-request/") && user.role === "donor") ||
            (href === management[0] && pathname.startsWith("/dashboard/edit-donation-request/") && user.role === "admin");
          return <Link key={href} href={href} aria-current={current ? "page" : undefined} onClick={onNavigate}
            className="public-menu-link dashboard-nav-link gap-3">
            <FontAwesomeIcon icon={icon} className="w-4 shrink-0" /><span>{label}</span>
            {href === managementPath && pending > 0 && <span className="volunteer-nav-count" key={pending} aria-label={pending + " pending"}>{pending}</span>}
          </Link>;
        })}
      </nav>
      <div className="dashboard-sidebar-footer mt-4 space-y-2 border-t border-base-300 pt-3">
        <Link href="/" onClick={onNavigate} className="dashboard-website-link public-menu-link dashboard-nav-link gap-3">
          <FontAwesomeIcon icon={faArrowUpRightFromSquare} className="w-4" />Back to Website
        </Link>
        <LogoutButton onSuccess={onNavigate} destination={user.role === "admin" ? "/admin" : "/login"} />
      </div>
    </>
  );
}

export default function DashboardSidebar({ user }) {
  const dialog = useRef(null);
  const open = useRef(null);
  const close = () => dialog.current?.close();
  const pathname = usePathname();
  const router = useRouter();
  const { data } = useVolunteerStatistics(user.role === "admin");
  const pending = data?.pending ?? 0;

  useEffect(() => {
    if (user.role === "admin") return;
    let active = true;
    let checking = false;
    async function synchronize() {
      if (document.hidden || checking) return;
      checking = true;
      try {
        const { data, error } = await authClient.getSession({ query: { disableCookieCache: true } });
        if (active && !error && (data?.user.role !== user.role || data?.user.status !== "active")) router.refresh();
      } catch {
        // A failed refresh does not change the current workspace.
      } finally {
        checking = false;
      }
    }
    const interval = window.setInterval(synchronize, 30_000);
    window.addEventListener("focus", synchronize);
    return () => {
      active = false;
      window.clearInterval(interval);
      window.removeEventListener("focus", synchronize);
    };
  }, [router, user.role]);

  useEffect(() => {
    dialog.current?.close();
    const desktop = matchMedia("(min-width: 64rem) and (min-height: 38rem)");
    const sync = () => { if (desktop.matches) dialog.current?.close(); };
    desktop.addEventListener("change", sync);
    return () => desktop.removeEventListener("change", sync);
  }, [pathname]);

  return (
    <>
      <aside className="dashboard-sidebar dashboard-rail hidden p-4 xl:p-5">
        <SidebarContent user={user} pending={pending} />
      </aside>
      <div className="admin-toolbar">
        <Link href="/" className="admin-toolbar-link">
          <FontAwesomeIcon icon={faArrowUpRightFromSquare} aria-hidden="true" /> Back to Website
        </Link>
        <div className="admin-toolbar-controls">
          <ThemeToggle />
          <Link href="/dashboard/profile" aria-label="My Profile" title="My Profile" className="admin-toolbar-avatar">
            <UserAvatar image={user.image} name={user.name} size={34} />
          </Link>
        </div>
      </div>
      <div className="dashboard-drawer">
        <div className="dashboard-mobile-toolbar">
        <button ref={open} type="button" className="btn btn-outline min-h-11" aria-haspopup="dialog" aria-controls="dashboard-menu"
          onClick={() => dialog.current.showModal()}>
          <FontAwesomeIcon icon={faBars} /> Dashboard menu
        </button>
          <div className="dashboard-mobile-controls">
            <ThemeToggle />
            <Link href="/dashboard/profile" className="dashboard-mobile-profile" aria-label="My Profile">
              <UserAvatar image={user.image} name={user.name} size={36} />
            </Link>
          </div>
        </div>
        <dialog ref={dialog} id="dashboard-menu" aria-label="Dashboard menu"
          className="dashboard-rail dashboard-mobile-menu fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-dvh max-w-none overflow-y-auto backdrop:bg-black/45"
          onClose={() => open.current?.focus()} onClick={(event) => {
            if (event.target === dialog.current && (event.clientX > dialog.current.getBoundingClientRect().right)) close();
          }}>
          <SidebarContent user={user} pending={pending} onNavigate={close} />
        </dialog>
      </div>
    </>
  );
}
