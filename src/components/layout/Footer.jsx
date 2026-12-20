import Link from "next/link";
import { cacheLife } from "next/cache";
import Logo from "@/components/brand/Logo";
import ScrollReveal from "@/components/ui/ScrollReveal";

const groups = [
  ["Explore", [["/", "Home"], ["/blood-donation-requests", "Blood Donation Requests"], ["/search", "Search Donors"], ["/register", "Register"]]],
  ["Resources", [["/#how-it-works", "How It Works"], ["/#blood-groups", "Blood Donation Awareness"], ["/#faq", "FAQ"], ["/#contact", "Contact"]]],
];

export default async function Footer() {
  "use cache";
  cacheLife("days");

  return (
    <footer className="public-footer border-t border-base-300 bg-base-200">
      <div className="public-container">
        <div className="grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr]">
          <ScrollReveal>
            <Link href="/" aria-label="LifeFlow home"><Logo /></Link>
            <p className="mt-3 text-sm font-semibold">Every Drop, A New Hope.</p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-secondary">Connecting blood donors and people who need blood across Bangladesh.</p>
          </ScrollReveal>
          {groups.map(([heading, links], index) => (
            <ScrollReveal key={heading} revealDelay={(index + 1) * 50}>
              <h2 className="font-bold">{heading}</h2>
              <ul className="mt-2 space-y-1 text-sm text-secondary">
                {links.map(([href, label]) => <li key={href}><Link href={href} className="inline-flex min-h-9 items-center hover:underline">{label}</Link></li>)}
              </ul>
            </ScrollReveal>
          ))}
          <ScrollReveal revealDelay={150}>
            <h2 className="font-bold">Get in touch</h2>
            <Link href="/#contact" className="mt-2 inline-flex min-h-9 items-center text-sm text-secondary hover:underline">Send a message</Link>
          </ScrollReveal>
        </div>
        <ScrollReveal className="flex flex-wrap justify-between gap-3 border-t border-base-300 pt-5 pb-20 text-sm text-secondary">
          <p>© {new Date().getFullYear()} LifeFlow</p>
          <p>For medical emergencies, contact your local emergency service.</p>
        </ScrollReveal>
      </div>
    </footer>
  );
}
