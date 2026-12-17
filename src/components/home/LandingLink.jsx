import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

export default function LandingLink({ href, children }) {
  return (
    <Link href={href} className="landing-link">
      {children}
      <span aria-hidden="true"><FontAwesomeIcon icon={faArrowRight} /></span>
    </Link>
  );
}
