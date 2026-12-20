import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft, faHandHoldingHeart, faHeartPulse, faUserCheck, faUserPlus, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import Logo from "@/components/brand/Logo";
import ThemeToggle from "@/components/ui/ThemeToggle";
import { landingFont } from "@/components/home/landing-font";
import AuthMotion from "./AuthMotion";
import "@/app/(public)/landing.css";
import "./auth-shell.css";

const editorial = {
  login: {
    lines: ["Good to have", "you back.", "Keep giving."],
    description: "Welcome back to a community where small acts of kindness can make a big difference.",
    icon: faHeartPulse,
  },
  admin: {
    label: "LifeFlow Administration",
    lines: ["Care for the", "community."],
    description: "Manage LifeFlow users and donation requests from the administration workspace.",
    icon: faShieldHalved,
  },
  register: {
    lines: ["Be the reason", "someone", "smiles again."],
    description: "Join a compassionate community of blood donors. Your journey towards making a difference starts here.",
    icon: faUserPlus,
  },
  complete: {
    label: "Your journey starts here",
    lines: ["One more step.", "A thousand", "reasons to care."],
    description: "Complete your donor profile and become part of the LifeFlow community.",
    icon: faUserCheck,
  },
};

export default function AuthShell({ mode, title, description, children, footer, next }) {
  const content = editorial[mode];
  const suffix = next && next !== "/dashboard" ? "?next=" + encodeURIComponent(next) : "";
  return (
    <div className={`landing auth-page ${landingFont.variable}`}>
      <header className="public-navbar auth-navbar relative z-20">
        <div className="flex items-center gap-3">
          <Link href="/" aria-label="LifeFlow home" className="shrink-0"><Logo /></Link>
          <Link href="/" className="auth-home"><FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" /><span className="hidden sm:inline">Back to Home</span><span className="sm:hidden">Home</span></Link>
          <ThemeToggle />
        </div>
      </header>
      <main className="auth-main">
        <AuthMotion>
          <section aria-labelledby="auth-title" className="auth-card">
            {["login", "register"].includes(mode) && (
              <nav className="auth-switch" aria-label="Choose authentication page">
                <Link href={"/login" + suffix} aria-current={mode === "login" ? "page" : undefined}>Log in</Link>
                <Link href={"/register" + suffix} aria-current={mode === "register" ? "page" : undefined}>Sign up</Link>
              </nav>
            )}
            <span className="auth-heading-icon" aria-hidden="true"><FontAwesomeIcon icon={content.icon} /></span>
            <h1 id="auth-title">{title}</h1>
            <p className="auth-description">{description}</p>
            {children}
            {footer && <div className="auth-footer">{footer}</div>}
          </section>
          <aside className="auth-editorial" aria-label="About LifeFlow">
            <p className="auth-kicker" data-auth-line>{content.label ?? "Every Drop, A New Hope."}</p>
            <h2>{content.lines.map((line, index) => (
              <span key={line} data-auth-line className={index === content.lines.length - 1 ? "public-accent" : undefined}>{line}</span>
            ))}</h2>
            <p className="auth-editorial-description" data-auth-line>{content.description}</p>
            <figure className="landing-hero-photo auth-editorial-photo" data-auth-photo>
              <div>
                <Image src={mode === "register" ? "/images/landing-clinic.webp" : "/images/landing-donor.webp"}
                  alt={mode === "register" ? "A blood donor’s view of a sunlit clinic" : "A donor gives a thumbs-up during a blood donation"}
                  fill sizes="(min-width: 1024px) 34vw, 1px" className="object-cover"
                  style={{ objectPosition: mode === "register" ? "center 64%" : "left center" }} />
              </div>
            </figure>
            <div className="auth-editorial-banner">
              <FontAwesomeIcon icon={faHandHoldingHeart} aria-hidden="true" />
              <div><h3>Kindness begins with you.</h3><p>One community. One purpose. Countless reasons to care.</p></div>
            </div>
          </aside>
        </AuthMotion>
      </main>
      <footer className="auth-page-footer">LifeFlow · Every Drop, A New Hope.</footer>
    </div>
  );
}
