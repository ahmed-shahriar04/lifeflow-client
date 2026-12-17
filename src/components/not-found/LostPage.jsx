import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faHandHoldingHeart, faHeartPulse, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import { landingFont } from "@/components/home/landing-font";
import LandingLink from "@/components/home/LandingLink";
import LostMascot from "./LostMascot";
import SafeBackButton from "./SafeBackButton";
import "@/app/(public)/landing.css";
import "./lost-page.css";

const destinations = [
  { label: "Find Donors", description: "Find your match.", icon: faMagnifyingGlass, href: "/search" },
  { label: "Blood Requests", description: "Help someone today.", icon: faHeartPulse, href: "/blood-donation-requests" },
  { label: "Funding", description: "Give with heart.", icon: faHandHoldingHeart, href: "/funding" },
];

export default function LostPage() {
  return (
    <div className={`landing lost-page ${landingFont.variable}`}>
      <section className="landing-hero lost-hero" aria-labelledby="lost-title">
        <div className="landing-container">
          <p className="lost-label">Error 404 — Page Not Found</p>
          <LostMascot />
          <h1 id="lost-title">Lost your way?<br /><span className="public-accent">Never lose hope.</span></h1>
          <p className="lost-description">The page you&apos;re looking for seems to have wandered off. But there&apos;s still a world of kindness waiting for you.</p>
          <div className="lost-actions">
            <LandingLink href="/">Back to Home</LandingLink>
            <SafeBackButton />
          </div>
        </div>
      </section>

      <section className="lost-destinations" aria-labelledby="lost-destinations-title">
        <div className="landing-container landing-section">
          <p className="lost-kicker">Let&apos;s find your way</p>
          <h2 id="lost-destinations-title">Where would you like to go?</h2>
          <nav aria-label="Suggested destinations" className="lost-links">
            {destinations.map(({ label, description, icon, href }) => (
              <Link href={href} key={href} className="lost-link">
                <span className="lost-link-icon"><FontAwesomeIcon icon={icon} aria-hidden="true" /></span>
                <span><strong>{label}</strong><small>{description}</small></span>
                <span className="lost-link-arrow"><FontAwesomeIcon icon={faArrowRight} aria-hidden="true" /></span>
              </Link>
            ))}
          </nav>
        </div>
      </section>

      <section className="landing-container lost-final">
        <div className="landing-final">
          <FontAwesomeIcon icon={faHandHoldingHeart} aria-hidden="true" />
          <div>
            <h2>Pages may get lost. Kindness never does.</h2>
            <p className="mt-2">Every Drop, A New Hope.</p>
          </div>
        </div>
      </section>
    </div>
  );
}
