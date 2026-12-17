"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHouse, faUser, faList, faPlus, faMagnifyingGlass, faHandHoldingHeart, faBars, faXmark } from "@fortawesome/free-solid-svg-icons";
import Logo from "@/components/brand/Logo";
import LogoutButton from "@/components/auth/LogoutButton";
import UserAvatar from "@/components/auth/UserAvatar";
import ThemeToggle from "@/components/ui/ThemeToggle";

const shared = [["/dashboard", "Dashboard", faHouse], ["/dashboard/profile", "My Profile", faUser]];
const donor = [
  ["/dashboard/my-donation-requests", "My Donation Requests", faList],
  ["/dashboard/create-donation-request", "Create Donation Request", faPlus],
  ["/search", "Search Donors", faMagnifyingGlass],
  ["/funding", "Funding", faHandHoldingHeart],
];
const management = ["/dashboard/all-blood-donation-request", "All Blood Donation Requests", faList];
const admin = ["/dashboard/all-users", "All Users", faUser];
const funding = ["/funding", "Funding", faHandHoldingHeart];

function SidebarContent({ user, onNavigate }) {
  const pathname = usePathname();
  const links = [...shared, ...(user.role === "donor" ? donor : [
    ...(user.role === "admin" ? [admin] : []), management, funding,
  ])];
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <Link href="/" aria-label="LifeFlow home" onClick={onNavigate}><Logo /></Link>
        <ThemeToggle />
      </div>
      <div className="my-6 flex items-center gap-3 rounded-box border border-base-300 p-3">
        <UserAvatar image={user.image} size={44} />
        <div className="min-w-0">
          <p className="wrap-anywhere text-sm font-bold">{user.name}</p>
          <p className="text-xs capitalize text-secondary">{user.role}</p>
        </div>
      </div>
      <nav aria-label="Dashboard navigation" className="space-y-1">
        {links.map(([href, label, icon]) => {
          const current = pathname === href ||
            (href === "/dashboard/my-donation-requests" && pathname.startsWith("/dashboard/edit-donation-request/") && user.role === "donor") ||
            (href === management[0] && pathname.startsWith("/dashboard/edit-donation-request/") && user.role === "admin");
          return <Link key={href} href={href} aria-current={current ? "page" : undefined} onClick={onNavigate}
            className={"public-menu-link gap-3 " + (current ? "public-nav-current" : "")}>
            <FontAwesomeIcon icon={icon} className="w-4 shrink-0" />{label}
          </Link>;
        })}
      </nav>
      <div className="mt-7 space-y-3 border-t border-base-300 pt-4">
        <Link href="/" onClick={onNavigate} className="public-menu-link gap-3">
          <FontAwesomeIcon icon={faHouse} className="w-4" />Back to Home
        </Link>
        <LogoutButton onSuccess={onNavigate} />
      </div>
    </>
  );
}

export default function DashboardSidebar({ user }) {
  const dialog = useRef(null);
  const open = useRef(null);
  const close = () => dialog.current?.close();
  const pathname = usePathname();

  useEffect(() => {
    dialog.current?.close();
    const desktop = matchMedia("(min-width: 1024px)");
    const sync = () => { if (desktop.matches) dialog.current?.close(); };
    desktop.addEventListener("change", sync);
    return () => desktop.removeEventListener("change", sync);
  }, [pathname]);

  return (
    <>
      <aside className="hidden border-r border-base-300 bg-base-200 p-4 lg:block xl:p-5">
        <SidebarContent user={user} />
      </aside>
      <div className="px-4 pt-4 lg:hidden">
        <button ref={open} type="button" className="btn btn-outline min-h-11" aria-haspopup="dialog" aria-controls="dashboard-menu"
          onClick={() => dialog.current.showModal()}>
          <FontAwesomeIcon icon={faBars} /> Dashboard menu
        </button>
        <dialog ref={dialog} id="dashboard-menu" aria-label="Dashboard menu"
          className="fixed inset-y-0 left-0 right-auto m-0 h-dvh max-h-dvh w-[min(20rem,90vw)] max-w-none overflow-y-auto border-r border-base-300 bg-base-200 p-4 text-base-content backdrop:bg-black/45 lg:hidden"
          onClose={() => open.current?.focus()} onClick={(event) => {
            if (event.target === dialog.current && (event.clientX > dialog.current.getBoundingClientRect().right)) close();
          }}>
          <button type="button" aria-label="Close dashboard menu" className="btn btn-ghost btn-square mb-3"
            onClick={close}><FontAwesomeIcon icon={faXmark} /></button>
          <SidebarContent user={user} onNavigate={close} />
        </dialog>
      </div>
    </>
  );
}
