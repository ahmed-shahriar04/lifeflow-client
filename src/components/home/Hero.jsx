"use client";

import ScrollReveal from "@/components/ui/ScrollReveal";
import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faDroplet, faMagnifyingGlass, faPlus } from "@fortawesome/free-solid-svg-icons";
import LandingLink from "./LandingLink";

const shortcuts = [
  { href: "/search", title: "Find a donor", detail: "Search by blood group and location", icon: faMagnifyingGlass },
  { href: "/blood-donation-requests", title: "Browse requests", detail: "See where donors are needed", icon: faDroplet },
  { href: "/dashboard/create-donation-request", title: "Request blood", detail: "Reach out to the donor community", icon: faPlus },
];

export default function Hero() {
  return (
    <section className="landing-hero landing-home-hero">
      <div className="landing-container landing-hero-grid">
        <div className="landing-hero-copy">
          <span className="home-eyebrow"><FontAwesomeIcon icon={faDroplet} aria-hidden="true" /> Blood donation across Bangladesh</span>
          <ScrollReveal as="h1">A little blood.<br /><em>A lot of hope.</em></ScrollReveal>
          <ScrollReveal as="p" revealDelay="100">Every drop brings new hope. Connect with blood donors and help save lives across Bangladesh.</ScrollReveal>
          <div className="landing-actions">
            <LandingLink href="/search" revealDelay={200}>Search Donors</LandingLink>
            <LandingLink href="/register" revealDelay={150}>Join as a Donor</LandingLink>
          </div>
        </div>
        <ScrollReveal as="figure" className="landing-hero-photo" revealDelay="100">
          <div>
            <Image src="/images/landing-donor.webp" alt="A donor gives a thumbs up while donating blood"
              fill preload sizes="(min-width: 1280px) 610px, (min-width: 900px) 45vw, 92vw"
              className="object-cover" />
          </div>
        </ScrollReveal>
      </div>
      <nav aria-label="Blood donation shortcuts" className="landing-container home-shortcuts">
        {shortcuts.map(({ href, title, detail, icon }) => (
          <Link key={href} href={href} className="home-shortcut">
            <span className="landing-section-icon"><FontAwesomeIcon icon={icon} aria-hidden="true" /></span>
            <span><strong>{title}</strong><small>{detail}</small></span>
            <FontAwesomeIcon icon={faArrowRight} aria-hidden="true" />
          </Link>
        ))}
      </nav>
    </section>
  );
}
