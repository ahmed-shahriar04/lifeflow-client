import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHandHoldingHeart, faShieldHalved } from "@fortawesome/free-solid-svg-icons";
import FundingPanel from "@/components/funding/FundingPanel";
import LandingLink from "@/components/home/LandingLink";
import { landingFont } from "@/components/home/landing-font";
import { requireSession } from "@/lib/auth-session";
import "../landing.css";
import "./funding.css";

export const metadata = { title: "Funding" };
export const instant = false;

export default async function FundingPage() {
  await requireSession("/funding");
  return (
    <div className={`landing funding-page ${landingFont.variable}`}>
      <section className="landing-hero funding-hero">
        <div className="landing-container landing-hero-grid">
          <div className="landing-hero-copy">
            <nav className="funding-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Funding</span>
            </nav>
            <h1 data-aos="landing-rise">Give a little.<br />Change a life.<br /><span className="public-accent">Spread hope.</span></h1>
            <p data-aos="landing-rise" data-aos-delay="50">Not every donation comes from a vein. Your financial support can help build a stronger, more compassionate blood donation community.</p>
            <div className="landing-actions">
              <LandingLink href="#give-fund" direction="down" revealDelay={100}>Give Fund</LandingLink>
            </div>
            <div className="funding-stripe-note" data-aos="landing-rise" data-aos-delay="150">
              <FontAwesomeIcon icon={faShieldHalved} aria-hidden="true" />
              <span>Payments powered by Stripe. <strong>Test mode. No real money is charged.</strong></span>
            </div>
          </div>
          <figure className="landing-hero-photo funding-hero-photo" data-aos="landing-rise" data-aos-delay="100">
            <div><Image src="/images/landing-donor.webp" alt="A blood donor giving a thumbs-up during a donation"
              fill preload sizes="(min-width: 900px) 35vw, 89vw" className="object-cover" /></div>
          </figure>
        </div>
      </section>

      <section className="landing-impact funding-impact" aria-labelledby="funding-impact-title">
        <div data-aos="landing-rise">
          <h2 id="funding-impact-title">Small contributions.<br />Meaningful impact.</h2>
          <p>Together, we can make a difference.</p>
        </div>
        <FontAwesomeIcon icon={faHandHoldingHeart} aria-hidden="true" data-aos="landing-rise" data-aos-delay="50" />
      </section>

      <FundingPanel />

      <section className="landing-container landing-section">
        <div className="landing-final">
          <div data-aos="landing-rise">
            <h2>A little generosity.<br />A world of difference.</h2>
            <p className="mt-3">Be part of something meaningful.</p>
          </div>
          <LandingLink href="#give-fund" direction="up">Give Fund</LandingLink>
        </div>
      </section>
    </div>
  );
}
