import Link from "next/link";
import Logo from "@/components/brand/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { getSession, isSessionConnectionError } from "@/lib/auth-session";
import Navigation from "./Navigation";

export function NavFrame({ children }) {
  return (
    <header className="public-navbar relative z-20 border-b border-base-300 bg-base-200">
      <div className="public-container flex min-h-19 items-center justify-between gap-3">
        <Link href="/" aria-label="LifeFlow home" className="shrink-0"><Logo /></Link>
        {children}
      </div>
    </header>
  );
}

export function NavbarFallback() {
  return <NavFrame><ThemeToggle /></NavFrame>;
}

export default async function Navbar() {
  const session = await getSession().catch((error) => {
    if (isSessionConnectionError(error)) return null;
    throw error;
  });
  const user = session?.user;
  return <NavFrame><Navigation user={user ? { name: user.name, image: user.image } : null} /></NavFrame>;
}
