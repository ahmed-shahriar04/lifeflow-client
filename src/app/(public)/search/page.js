import ScrollReveal, { ScrollRevealIcon } from "@/components/ui/ScrollReveal";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHandHoldingHeart } from "@fortawesome/free-solid-svg-icons";
import DonorSearch from "@/components/donors/DonorSearch";
import LandingLink from "@/components/home/LandingLink";
import { landingFont } from "@/components/home/landing-font";
import "../landing.css";
import "./search.css";

export const metadata = {
  title: "Find a Blood Donor",
  description: "Search for LifeFlow donors in Bangladesh by blood group, district, and upazila.",
};

export default function SearchPage() {
  return (
    <div className={`landing donor-search-page ${landingFont.variable}`}>
      <section className="landing-hero donor-search-hero donor-search-screen">
        <div className="landing-container landing-hero-grid">
          <div className="landing-hero-copy">
            <nav className="donor-search-breadcrumb" aria-label="Breadcrumb">
              <Link href="/">Home</Link><span aria-hidden="true">/</span><span aria-current="page">Find Donors</span>
            </nav>
            <ScrollReveal as="h1">Find a donor.<br />Find a reason<br /><span className="public-accent">to hope.</span></ScrollReveal>
            <ScrollReveal as="p" revealDelay="50">Connect with compassionate blood donors across Bangladesh. The help you need could be closer than you think.</ScrollReveal>
            <div className="landing-actions">
              <LandingLink href="#find-donors" direction="down" revealDelay={100}>Find a Donor</LandingLink>
            </div>
          </div>
          <ScrollReveal as="figure" className="landing-hero-photo donor-search-hero-photo" revealDelay="100">
            <div><Image src="/images/landing-donor.webp" alt="A person gives a thumbs up while donating blood"
              fill preload sizes="(min-width: 900px) 35vw, 89vw" className="object-cover" /></div>
          </ScrollReveal>
        </div>
      </section>

      <section className="landing-impact donor-search-impact donor-search-screen" aria-labelledby="donor-impact-title">
        <ScrollReveal>
          <h2 id="donor-impact-title">Hope is closer than you think.</h2>
          <p>Connecting donors. Supporting communities.</p>
        </ScrollReveal>
        <ScrollRevealIcon icon={faHandHoldingHeart} aria-hidden="true" revealDelay="50" />
      </section>

      <section id="find-donors" className="landing-container landing-section donor-search-section" aria-labelledby="find-donors-title">
        <ScrollReveal className="donor-search-screen donor-search-intro">
          <p className="donor-search-kicker">Find your match</p>
          <h2 id="find-donors-title">Search blood donors.</h2>
          <p className="landing-lede">Browse available donors or filter by blood group and location.</p>
        </ScrollReveal>
        <DonorSearch />
      </section>

      <section className="landing-container landing-section landing-split donor-request-cta donor-search-screen">
        <ScrollReveal as="figure" className="landing-hero-photo donor-request-photo">
          <div><Image src="/images/landing-clinic.webp" alt="A donor giving blood in a sunlit clinic"
            fill sizes="(min-width: 900px) 34vw, 88vw" className="object-cover" /></div>
        </ScrollReveal>
        <ScrollReveal>
          <p className="donor-search-kicker">Can’t find a match?</p>
          <h2>Let our community help you.</h2>
          <p className="landing-lede">Create a blood donation request and reach out to our donor community.</p>
          <div className="landing-actions"><LandingLink href="/dashboard/create-donation-request">Request Blood</LandingLink></div>
        </ScrollReveal>
      </section>

      <section className="landing-container landing-section donor-search-screen">
        <div className="landing-final donor-final">
          <ScrollReveal>
            <h2>You could be someone&apos;s hero.</h2>
            <p className="mt-3">Become a donor. Make every drop count.</p>
          </ScrollReveal>
          <LandingLink href="/register">Join as a Donor</LandingLink>
        </div>
      </section>
    </div>
  );
}
