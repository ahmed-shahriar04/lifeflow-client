"use client";

import Image from "next/image";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight, faMagnifyingGlass } from "@fortawesome/free-solid-svg-icons";
import useEntrance from "@/hooks/useEntrance";

export default function Hero() {
  const entrance = useEntrance();

  return (
    <section className="public-container grid items-center gap-9 pb-10 pt-10 sm:pb-14 sm:pt-14 lg:grid-cols-[1fr_1.05fr] lg:gap-14 lg:py-16">
      <div ref={entrance}>
        <p className="public-kicker">Every Drop, A New Hope.</p>
        <h1 className="mt-5 max-w-[12ch] text-[clamp(2.45rem,6vw,5.25rem)] font-extrabold leading-[1.04] tracking-[-0.055em]">
          Give Blood. <span className="public-accent">Give Hope.</span> Save Lives.
        </h1>
        <p className="mt-5 max-w-lg text-base leading-relaxed text-secondary sm:text-lg">
          Connect with donors and people who need blood across Bangladesh. Join a community ready to help when someone needs it most.
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/register" className="btn btn-primary public-action">Join as a Donor <FontAwesomeIcon icon={faArrowRight} /></Link>
          <Link href="/search" className="btn btn-outline public-action"><FontAwesomeIcon icon={faMagnifyingGlass} /> Search Donors</Link>
        </div>
      </div>
      <figure className="relative aspect-[4/3] overflow-hidden rounded-[1.6rem] bg-base-300 sm:rounded-[2rem]">
        <Image src="/images/lifeflow-donor.webp" alt="A blood donor talking with a healthcare volunteer at a community donation clinic"
          fill preload sizes="(min-width: 1280px) 580px, (min-width: 1024px) 48vw, 94vw" className="object-cover" />
      </figure>
    </section>
  );
}
