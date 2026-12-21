import ScrollReveal from "@/components/ui/ScrollReveal";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faLocationDot } from "@fortawesome/free-solid-svg-icons";
import UserAvatar from "@/components/auth/UserAvatar";

export default function DonorCard({ donor, delay }) {
  return (
    <ScrollReveal as="li" className="donor-result-card" revealDelay={delay}>
      <div className="flex items-center justify-between gap-3">
        <UserAvatar image={donor.image} name={donor.name} size={52} />
        <span className="donor-card-blood" aria-label={"Blood group " + donor.bloodGroup}>{donor.bloodGroup}</span>
      </div>
      <h3>{donor.name}</h3>
      <p className="donor-card-location"><FontAwesomeIcon icon={faLocationDot} aria-hidden="true" /> {donor.district}, {donor.upazila}</p>
      <p data-fixture-label={donor.demo || undefined} className="mt-auto pt-3 text-xs font-semibold text-secondary">{donor.demo ? "Sample donor" : "Registered donor"}</p>
    </ScrollReveal>
  );
}
