import ScrollReveal from "@/components/ui/ScrollReveal";
import { Suspense } from "react";
import Image from "next/image";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faUserPlus, faMagnifyingGlass, faHandHoldingHeart,
  faDroplet, faPeopleGroup, faHospital, faPhone, faPlus, faCommentDots,
} from "@fortawesome/free-solid-svg-icons";
import Hero from "@/components/home/Hero";
import ImpactStatistics, { ImpactStrip } from "@/components/home/ImpactStatistics";
import UrgentRequests, { UrgentRequestsContent } from "@/components/home/UrgentRequests";
import ContactForm from "@/components/home/ContactForm";
import LandingChatButton from "@/components/home/LandingChatButton";
import LandingLink from "@/components/home/LandingLink";
import { landingFont } from "@/components/home/landing-font";
import { bloodGroups } from "@/lib/auth-input";
import "./landing.css";

const description = "LifeFlow connects blood donors with people who need blood across Bangladesh. Join as a donor or explore blood donation requests.";
export const metadata = {
  metadataBase: new URL(process.env.BETTER_AUTH_URL || "http://localhost:3000"),
  title: { absolute: "LifeFlow | Every Drop, A New Hope." },
  description,
  openGraph: {
    type: "website",
    siteName: "LifeFlow",
    title: "LifeFlow | Every Drop, A New Hope.",
    description,
    images: [{ url: "/images/landing-donor.webp", alt: "A donor gives a thumbs up while donating blood" }],
  },
};

const steps = [
  [faUserPlus, "Register as a donor", "Create your account with your blood group and location."],
  [faMagnifyingGlass, "Connect with people in need", "Browse requests and see when and where someone needs a donor."],
  [faHandHoldingHeart, "Donate and make a difference", "Respond to a suitable request and follow the donation centre’s screening process."],
];

const benefits = [
  [faHospital, "Support patient care", "Donated blood helps hospitals care for people who need transfusions."],
  [faPeopleGroup, "Build a dependable donor community", "Voluntary donations help keep blood available when hospitals need it."],
];

const faqs = [
  ["Who can donate blood?", "Eligibility depends on local rules and a health screening by the donation centre. Ask the centre about its current requirements."],
  ["How can I register as a donor?", "Choose Join as a Donor and fill in your contact, blood group and location details."],
  ["How do I find a blood donation request?", "Visit Blood Donation Requests to browse pending requests. Sign in to view the full details."],
  ["What should I do before donating blood?", "Follow the donation centre’s preparation instructions. Tell the screening staff about medicines you take and any recent illness."],
  ["How do I create a blood donation request?", "Sign in as a donor and choose Create Donation Request from your dashboard. Enter the recipient’s name, location and donation details."],
  ["Is LifeFlow a medical service?", "LifeFlow connects donors with people who need blood. For urgent medical help, contact your local emergency service or healthcare provider."],
];

export default function Home() {
  const configuredPhone = process.env.LIFEFLOW_CONTACT_PHONE?.trim() || "";
  const contactPhone = /^\+?[\d ()-]+$/.test(configuredPhone) && /^\+?\d{7,15}$/.test(configuredPhone.replace(/[ ()-]/g, ""))
    ? configuredPhone : null;
  return (
    <div className={`landing ${landingFont.variable}`}>
      <Hero />
      <Suspense fallback={<ImpactStrip loading />}><ImpactStatistics /></Suspense>
      <Suspense fallback={<UrgentRequestsContent loading />}><UrgentRequests /></Suspense>
      <section id="how-it-works" className="landing-container landing-section home-steps">
        <div><ScrollReveal as="h2">How LifeFlow works</ScrollReveal></div>
        <ol className="landing-rows">
          {steps.map(([icon, title, detail], index) => (
            <ScrollReveal as="li" key={title} revealDelay={index * 50}>
              <span className="landing-section-icon"><FontAwesomeIcon icon={icon} /></span>
              <div><h3>{title}</h3><p>{detail}</p></div>
            </ScrollReveal>
          ))}
        </ol>
      </section>
      <section className="landing-container landing-section landing-split landing-why">
        <ScrollReveal as="figure" className="landing-clinic">
          <Image src="/images/landing-clinic.webp" alt="Sunlight falling across red chairs in a blood donation clinic"
            fill sizes="(min-width: 1024px) 35vw, 90vw" className="object-cover" />
        </ScrollReveal>
        <div>
          <ScrollReveal as="h2">Why donate blood?</ScrollReveal>
          <ScrollReveal as="p" className="landing-lede" revealDelay="50">Blood donation is one way to support your community and help hospitals care for patients.</ScrollReveal>
          <ul className="landing-rows mt-4">
            {benefits.map(([icon, title, detail], index) => (
              <ScrollReveal as="li" key={title} revealDelay={index * 50}>
                <span className="landing-section-icon"><FontAwesomeIcon icon={icon} /></span>
                <div><h3>{title}</h3><p>{detail}</p></div>
              </ScrollReveal>
            ))}
          </ul>
        </div>
      </section>
      <section id="blood-groups" className="landing-container landing-blood-groups landing-split">
        <div>
          <ScrollReveal as="h2">Know your blood group</ScrollReveal>
          <ScrollReveal as="p" className="landing-lede" revealDelay="50">
            LifeFlow supports all eight common ABO and Rh blood groups. A healthcare professional determines donation eligibility and transfusion suitability.
          </ScrollReveal>
        </div>
        <ul aria-label="Supported blood groups" className="landing-groups">
          {bloodGroups.map((group, index) => (
            <ScrollReveal as="li" key={group} revealDelay={(index % 4) * 50}>
              <FontAwesomeIcon icon={faDroplet} aria-hidden="true" />{group}
            </ScrollReveal>
          ))}
        </ul>
      </section>
      <section className="landing-container landing-section landing-ai">
        <ScrollReveal as="span" className="landing-section-icon" aria-hidden="true"><FontAwesomeIcon icon={faCommentDots} /></ScrollReveal>
        <ScrollReveal revealDelay="50">
          <h2>LifeFlow AI</h2>
          <p className="landing-lede">Ask about donor eligibility, preparing for an appointment, or what to expect after giving blood.</p>
        </ScrollReveal>
        <LandingChatButton />
      </section>
      <section id="faq" className="landing-container landing-section landing-split">
        <ScrollReveal>
          <h2>Frequently asked questions</h2>
          <a className="link mt-3 inline-block text-sm text-secondary"
            href="https://www.who.int/news-room/questions-and-answers/item/blood-products-why-should-i-donate-blood">WHO blood donation guidance</a>
        </ScrollReveal>
        <div className="landing-faq">
          {faqs.map(([question, answer], index) => (
            <ScrollReveal as="details" key={question} className="group" revealDelay={(index % 3) * 50}>
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
                {question}<FontAwesomeIcon icon={faPlus} className="public-accent shrink-0 group-open:rotate-45" />
              </summary>
              <p className="pb-4 text-sm leading-relaxed text-secondary">{answer}</p>
            </ScrollReveal>
          ))}
        </div>
      </section>
      <section id="contact" className="landing-band">
        <div className="landing-container landing-section landing-split">
          <ScrollReveal>
            <h2>Contact us</h2>
            <p className="mt-3 max-w-sm leading-relaxed text-secondary">Send a question or share feedback about LifeFlow.</p>
            <div className="mt-6 flex items-center gap-3">
              <span className="public-icon"><FontAwesomeIcon icon={faPhone} /></span>
              <div>
                <p className="text-sm font-bold">Contact number</p>
                {contactPhone ? <a className="link text-sm text-secondary" href={"tel:" + contactPhone.replace(/[ ()-]/g, "")}>{contactPhone}</a> : <span className="text-sm text-secondary" aria-label="Contact number unpublished">+880 1*** ******</span>}
              </div>
            </div>
          </ScrollReveal>
          <ScrollReveal revealDelay="50"><ContactForm /></ScrollReveal>
        </div>
      </section>
      <section className="landing-container landing-section">
        <div className="landing-final">
          <ScrollReveal as="h2">Your next donation could make a difference.</ScrollReveal>
          <LandingLink href="/register">Join as a Donor</LandingLink>
        </div>
      </section>
    </div>
  );
}
