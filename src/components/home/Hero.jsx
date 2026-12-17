"use client";

import Image from "next/image";
import LandingLink from "./LandingLink";
import useEntrance from "@/hooks/useEntrance";

export default function Hero() {
  const entrance = useEntrance();

  return (
    <section className="landing-hero">
      <div className="landing-container landing-hero-grid">
        <div ref={entrance} className="landing-hero-copy">
          <h1>Donate blood,<br />save lives!</h1>
          <p>Every drop brings new hope. Connect with blood donors and help save lives across Bangladesh.</p>
          <div className="landing-actions">
            <LandingLink href="/register">Join as a Donor</LandingLink>
            <LandingLink href="/search">Search Donors</LandingLink>
          </div>
        </div>
        <figure className="landing-hero-photo">
          <div>
            <Image src="/images/landing-donor.webp" alt="A donor gives a thumbs up while donating blood"
              fill preload sizes="(min-width: 1800px) 750px, (min-width: 900px) 42vw, (min-width: 640px) 75vw, 88vw"
              className="object-cover" />
          </div>
        </figure>
      </div>
    </section>
  );
}
