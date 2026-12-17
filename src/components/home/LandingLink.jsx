import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

export default function LandingLink({ href, children, revealDelay = 0 }) {
  return (
    <span className="inline-flex" data-aos="landing-rise" data-aos-delay={revealDelay}>
      <Link href={href} className="landing-link">
        {children}
        <span aria-hidden="true"><FontAwesomeIcon icon={faArrowRight} /></span>
      </Link>
    </span>
  );
}
