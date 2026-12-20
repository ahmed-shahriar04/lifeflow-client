import ScrollReveal, { ScrollRevealIcon } from "@/components/ui/ScrollReveal";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHandHoldingHeart, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import FundingPanel from "@/components/funding/FundingPanel";
import LandingLink from "@/components/home/LandingLink";
import { landingFont } from "@/components/home/landing-font";
import { hasFundingPreview } from "@/lib/funding-preview";
import { requireSession } from "@/lib/auth-session";
import "../landing.css";
import "./funding.css";

export const metadata = { title: "Funding" };
export const instant = false;

export default async function FundingPage() {
  const preview = hasFundingPreview();
  if (preview) await requireSession("/funding");
  return (
    <div className={`landing funding-page ${landingFont.variable}`}>
      <section className="landing-hero funding-hero">
        <div className="landing-container landing-hero-grid">
          <div className="landing-hero-copy">
            <nav className="funding-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Funding</span>
            </nav>
            <ScrollReveal as="h1">Give a little.<br />Change a life.<br /><span className="public-accent">Spread hope.</span></ScrollReveal>
            <ScrollReveal as="p" revealDelay="50">Not every donation comes from a vein. Your financial support can help build a stronger, more compassionate blood donation community.</ScrollReveal>
            <div className="landing-actions">
              <LandingLink href={preview ? "#give-fund" : "/register"} direction={preview ? "down" : "right"} revealDelay={100}>
                {preview ? "Give Fund" : "Become a Donor"}
              </LandingLink>
            </div>
            {preview && <ScrollReveal className="funding-stripe-note" revealDelay="150">
              <FontAwesomeIcon icon={faShieldHalved} aria-hidden="true" />
              <span>Payments powered by Stripe. <strong>Test mode. No real money is charged.</strong></span>
            </ScrollReveal>}
          </div>
          <ScrollReveal as="figure" className="landing-hero-photo funding-hero-photo" revealDelay="100">
            <div><Image src="/images/landing-donor.webp" alt="A blood donor giving a thumbs-up during a donation"
              fill preload sizes="(min-width: 900px) 35vw, 89vw" className="object-cover" /></div>
          </ScrollReveal>
        </div>
      </section>

      <section className="landing-impact funding-impact" aria-labelledby="funding-impact-title">
        <ScrollReveal>
          <h2 id="funding-impact-title">Small contributions.<br />Meaningful impact.</h2>
          <p>Together, we can make a difference.</p>
        </ScrollReveal>
        <ScrollRevealIcon icon={faHandHoldingHeart} aria-hidden="true" revealDelay="50" />
      </section>

      {preview ? <FundingPanel /> : <section className="landing-container landing-section" aria-labelledby="funding-availability">
        <ScrollReveal>
          <h2 id="funding-availability">Online contributions are currently unavailable.</h2>
          <p className="landing-lede">You can still support the community by responding to an active blood donation request.</p>
        </ScrollReveal>
        <div className="landing-actions"><LandingLink href="/blood-donation-requests">Browse blood requests</LandingLink></div>
      </section>}

      <section className="landing-container landing-section">
        <div className="landing-final">
          <ScrollReveal>
            <h2>A little generosity.<br />A world of difference.</h2>
            <p className="mt-3">Be part of something meaningful.</p>
          </ScrollReveal>
          <LandingLink href={preview ? "#give-fund" : "/blood-donation-requests"} direction={preview ? "up" : "right"}>
            {preview ? "Give Fund" : "Browse blood requests"}
          </LandingLink>
        </div>
      </section>
    </div>
  );
}
