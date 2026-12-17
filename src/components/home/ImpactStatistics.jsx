import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faHandHoldingHeart, faLocationDot, faUsers, faDroplet } from "@fortawesome/free-solid-svg-icons";
import { connection } from "next/server";

const number = new Intl.NumberFormat("en");

export function ImpactStrip({ statistics, loading = false }) {
  const metrics = [
    ["Registered donors", faUsers, statistics?.registeredDonors, loading ? "Loading" : "Unavailable"],
    ["Pending blood requests", faDroplet, statistics?.pendingRequests, loading ? "Loading" : "Unavailable"],
    ["Completed donations", faHandHoldingHeart, statistics?.completedDonations, loading ? "Loading" : "Unavailable"],
    ["Supported districts", faLocationDot, statistics?.supportedDistricts, loading ? "Loading" : "Unavailable"],
  ];
  return (
    <section aria-label="LifeFlow statistics" className="public-container pb-8">
      <dl className="impact-strip grid grid-cols-2 gap-px overflow-hidden rounded-box lg:grid-cols-4">
        {metrics.map(([label, icon, value, fallback]) => (
          <div key={label} className="impact-cell flex min-w-0 flex-col items-start gap-2 px-4 py-5 sm:flex-row sm:gap-4 sm:px-6">
            <span className="impact-icon grid size-10 shrink-0 place-items-center rounded-field">
              <FontAwesomeIcon icon={icon} />
            </span>
            <div className="min-w-0">
              <dt className="text-sm font-medium">{label}</dt>
              <dd className="mt-1 font-heading text-lg font-extrabold">
                {Number.isSafeInteger(value) && value >= 0 ? number.format(value) : fallback}
              </dd>
            </div>
          </div>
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
