import ScrollReveal from "@/components/ui/ScrollReveal";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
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
      <section id="find-donors" className="landing-container landing-section donor-search-section" aria-labelledby="find-donors-title">
        <ScrollReveal className="donor-search-screen donor-search-intro">
          <h1 id="find-donors-title">Search blood donors</h1>
          <p className="landing-lede">Choose a blood group, district, and upazila, then select Search Donors.</p>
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
