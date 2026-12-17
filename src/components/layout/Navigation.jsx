"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars } from "@fortawesome/free-solid-svg-icons";
import ThemeToggle from "@/components/ui/ThemeToggle";
import LogoutButton from "@/components/auth/LogoutButton";
import UserAvatar from "@/components/auth/UserAvatar";

const publicLinks = [
  ["/", "Home"], ["/blood-donation-requests", "Blood Donation Requests"], ["/search", "Search Donors"],
];

function Menu({ label, trigger, children, className = "" }) {
  const pathname = usePathname();
  const menu = useRef(null);
  const summary = useRef(null);
  const previousPath = useRef(pathname);

  useEffect(() => {
    const details = menu.current;
    if (previousPath.current !== pathname) details.open = false;
    previousPath.current = pathname;
    function dismiss(event) {
      if (details.open && !details.contains(event.target)) details.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [pathname]);

  return (
    <details ref={menu} className={"relative " + className} onKeyDown={(event) => {
      if (event.key === "Escape" && menu.current.open) {
        menu.current.open = false;
        summary.current.focus();
      }
    }}>
      <summary ref={summary} aria-label={label}
        className="btn btn-square btn-ghost min-h-11 min-w-11 cursor-pointer list-none [&::-webkit-details-marker]:hidden">
        {trigger}
      </summary>
      <div className="absolute right-0 top-full mt-2 max-h-[calc(100dvh-5rem)] w-60 max-w-[calc(100vw-2rem)] overflow-y-auto overscroll-contain rounded-box border border-base-300 bg-base-200 p-2 shadow-lg"
        onClick={(event) => {
          if (event.target.closest("a")) {
            menu.current.open = false;
            summary.current.focus();
          }
        }}>
        {children}
      </div>
    </details>
  );
}

export default function Navigation({ user }) {
  const pathname = usePathname();
  const links = user ? [...publicLinks, ["/funding", "Funding"]] : publicLinks;

  function navLinks(mobile = false) {
    return links.map(([href, label]) => {
      const current = href === pathname || (href !== "/" && pathname.startsWith(href + "/"));
      return <Link key={href} href={href} aria-current={current ? "page" : undefined}
        className={(mobile ? "public-menu-link" : "public-nav-link") + (current ? " public-nav-current" : "")}>
        {label}
      </Link>;
    });
  }

  return (
    <>
      <nav aria-label="Main navigation" className="hidden items-center gap-1 lg:flex">{navLinks()}</nav>
      <div className="flex items-center gap-1.5 sm:gap-2">
        <ThemeToggle />
        {user ? (
          <Menu label="Account menu" trigger={<UserAvatar image={user.image} />}>
            <p className="wrap-anywhere px-3 pb-2 pt-1 text-sm font-bold">{user.name}</p>
            <Link className="public-menu-link" href="/dashboard">Dashboard</Link>
            <Link className="public-menu-link" href="/dashboard/profile">My Profile</Link>
            <div className="mt-1 border-t border-base-300 px-2 py-2"><LogoutButton /></div>
          </Menu>
        ) : (
          <div className="hidden items-center gap-2 lg:flex">
            <Link href="/login" className="public-nav-link">Login</Link>
            <Link href="/register" className="btn btn-primary">Join as a Donor</Link>
          </div>
        )}
        <Menu label="Open navigation" trigger={<FontAwesomeIcon icon={faBars} />} className="lg:hidden">
          <nav aria-label="Mobile navigation">
            {navLinks(true)}
            {!user && <>
              <Link className="public-menu-link" href="/login">Login</Link>
              <Link className="public-menu-link font-bold" href="/register">Join as a Donor</Link>
            </>}
          </nav>
        </Menu>
      </div>
    </>
  );
}
