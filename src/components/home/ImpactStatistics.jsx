import ScrollReveal from "@/components/ui/ScrollReveal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHandHoldingHeart, faLocationDot, faUsers, faDroplet } from "@fortawesome/free-solid-svg-icons";
import { connection } from "next/server";
import LandingLink from "./LandingLink";

const number = new Intl.NumberFormat("en");

export function ImpactStrip({ statistics, loading = false }) {
  const metrics = [
    ["Registered donors", faUsers, statistics?.registeredDonors, loading ? "Loading" : "Unavailable"],
    ["Pending blood requests", faDroplet, statistics?.pendingRequests, loading ? "Loading" : "Unavailable"],
    ["Completed donations", faHandHoldingHeart, statistics?.completedDonations, loading ? "Loading" : "Unavailable"],
    ["Supported districts", faLocationDot, statistics?.supportedDistricts, loading ? "Loading" : "Unavailable"],
  ];
  return (
    <section className="landing-impact" aria-labelledby="landing-impact-title">
      <div className="landing-impact-heading">
        <div>
          <ScrollReveal as="h2" id="landing-impact-title">Every drop brings new hope.</ScrollReveal>
          <ScrollReveal as="p" revealDelay="50">See how the LifeFlow community is connecting donors across Bangladesh.</ScrollReveal>
        </div>
        <LandingLink href="/register">Join as a Donor</LandingLink>
      </div>
      <dl className="landing-metrics">
        {metrics.map(([label, icon, value, fallback], index) => (
          <ScrollReveal key={label} revealDelay={index * 50}>
            <span className="landing-metric-icon" aria-hidden="true">
              <FontAwesomeIcon icon={icon} />
            </span>
            <div className="min-w-0">
              <dt className="text-sm font-medium">{label}</dt>
              <dd className="landing-metric-value">
                {Number.isSafeInteger(value) && value >= 0 ? number.format(value) : fallback}
              </dd>
            </div>
          </ScrollReveal>
        ))}
      </dl>
    </section>
  );
}

export default async function ImpactStatistics() {
  await connection();
  let statistics;
  try {
    const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/api/public/statistics", {
      cache: "no-store", signal: AbortSignal.timeout(4500),
    });
    if (response.ok) statistics = await response.json();
  } catch {
    // The rest of the homepage remains usable without the public API.
  }
  return <ImpactStrip statistics={statistics} />;
}
