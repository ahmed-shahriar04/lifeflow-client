import { Suspense } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faArrowRight, faUserPlus, faMagnifyingGlass, faHandHoldingHeart,
  faDroplet, faPeopleGroup, faHospital, faPhone, faPlus,
} from "@fortawesome/free-solid-svg-icons";
import RevealSection from "@/components/ui/RevealSection";
import Hero from "@/components/home/Hero";
import ImpactStatistics, { ImpactStrip } from "@/components/home/ImpactStatistics";
import UrgentRequests, { UrgentRequestsContent } from "@/components/home/UrgentRequests";
import ContactForm from "@/components/home/ContactForm";
import { bloodGroups } from "@/lib/auth-input";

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
    images: [{ url: "/images/lifeflow-donor.webp", alt: "A donor and a healthcare volunteer at a donation clinic" }],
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
  ["How do I find a blood donation request?", "Visit Blood Donation Requests. Pending requests will appear there once the public directory opens."],
  ["What should I do before donating blood?", "Follow the donation centre’s preparation instructions. Tell the screening staff about medicines you take and any recent illness."],
  ["How do I create a blood donation request?", "Sign in as a donor and choose Create Donation Request from your dashboard. Enter the recipient’s name, location and donation details."],
  ["Is LifeFlow a medical service?", "LifeFlow connects donors with people who need blood. For urgent medical help, contact your local emergency service or healthcare provider."],
];

export default function Home() {
  const configuredPhone = process.env.LIFEFLOW_CONTACT_PHONE?.trim() || "";
  const contactPhone = /^\+?[\d ()-]+$/.test(configuredPhone) && /^\+?\d{7,15}$/.test(configuredPhone.replace(/[ ()-]/g, ""))
    ? configuredPhone : null;
  return (
    <>
      <Hero />
      <Suspense fallback={<ImpactStrip loading />}><ImpactStatistics /></Suspense>
      <RevealSection id="how-it-works" className="public-container public-section">
        <h2 className="public-heading">How LifeFlow works</h2>
        <div className="mt-7 grid gap-4 md:grid-cols-3">
          {steps.map(([icon, title, detail], index) => (
            <article key={title} className="rounded-box border border-base-300 bg-base-200 p-5 sm:p-6">
              <div className="flex items-center justify-between">
                <span className="public-icon"><FontAwesomeIcon icon={icon} /></span>
                <span className="text-sm font-semibold text-secondary">Step {index + 1}</span>
              </div>
              <h3 className="mt-5 font-heading text-lg font-extrabold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-secondary">{detail}</p>
            </article>
          ))}
        </div>
      </RevealSection>
      <Suspense fallback={<UrgentRequestsContent loading />}><UrgentRequests /></Suspense>
      <RevealSection id="blood-groups" className="public-container public-section grid gap-7 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div>
          <h2 className="public-heading">Know your blood group</h2>
          <p className="mt-3 max-w-xl leading-relaxed text-secondary">
            LifeFlow supports all eight common ABO and Rh blood groups. A healthcare professional determines donation eligibility and transfusion suitability.
          </p>
        </div>
        <ul aria-label="Supported blood groups" className="grid grid-cols-4 gap-2 sm:gap-3">
          {bloodGroups.map((group) => (
            <li key={group} className="group-tile grid min-h-18 place-items-center content-center gap-1 rounded-box border border-base-300 bg-base-200 text-lg font-extrabold sm:min-h-21 sm:text-xl">
              <FontAwesomeIcon icon={faDroplet} className="public-accent text-[0.8rem]" />{group}
            </li>
          ))}
        </ul>
      </RevealSection>
      <section className="border-y border-base-300 bg-base-200">
        <div className="public-container public-section grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="public-heading">Why donate blood?</h2>
            <p className="mt-3 max-w-sm leading-relaxed text-secondary">Blood donation is one way to support your community and help hospitals care for patients.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {benefits.map(([icon, title, detail]) => (
              <article key={title} className="rounded-box border border-base-300 bg-base-100 p-5">
                <span className="public-icon"><FontAwesomeIcon icon={icon} /></span>
                <h3 className="mt-3 text-lg font-extrabold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-secondary">{detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section id="faq" className="public-container public-section grid gap-6 lg:grid-cols-[0.75fr_1.25fr]">
        <div>
          <h2 className="public-heading">Frequently asked questions</h2>
          <a className="link mt-3 inline-block text-sm text-secondary"
            href="https://www.who.int/news-room/questions-and-answers/item/blood-products-why-should-i-donate-blood">WHO blood donation guidance</a>
        </div>
        <div className="space-y-2">
          {faqs.map(([question, answer]) => (
            <details key={question} className="group rounded-box border border-base-300 bg-base-200">
              <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 rounded-box px-4 py-3 font-semibold [&::-webkit-details-marker]:hidden">
                {question}<FontAwesomeIcon icon={faPlus} className="public-accent shrink-0 group-open:rotate-45" />
              </summary>
              <p className="px-4 pb-4 text-sm leading-relaxed text-secondary">{answer}</p>
            </details>
          ))}
        </div>
      </section>
      <section id="contact" className="border-y border-base-300 bg-base-200">
        <div className="public-container public-section grid gap-7 lg:grid-cols-[0.8fr_1.2fr]">
          <div>
            <h2 className="public-heading">Contact us</h2>
            <p className="mt-3 max-w-sm leading-relaxed text-secondary">Send a question or share feedback about LifeFlow.</p>
            <div className="mt-6 flex items-center gap-3">
              <span className="public-icon"><FontAwesomeIcon icon={faPhone} /></span>
              <div>
                <p className="text-sm font-bold">Contact number</p>
                {contactPhone
                  ? <a className="link text-sm text-secondary" href={"tel:" + contactPhone.replace(/[ ()-]/g, "")}>{contactPhone}</a>
                  : <p className="text-sm text-secondary">Pending verification</p>}
              </div>
            </div>
          </div>
          <ContactForm />
        </div>
      </section>
      <section className="public-container py-10 sm:py-14">
        <div className="public-cta flex flex-wrap items-center justify-between gap-5 rounded-[1.5rem] px-5 py-8 sm:px-9">
          <h2 className="max-w-lg text-2xl font-extrabold tracking-tight sm:text-4xl">Your next donation could make a difference.</h2>
          <div className="flex flex-wrap gap-2">
            <Link href="/register" className="btn public-cta-primary public-action">Join as a Donor</Link>
            <Link href="/search" className="btn btn-outline public-action">Find Blood Donors</Link>
          </div>
        </div>
      </section>
    </>
  );
}
