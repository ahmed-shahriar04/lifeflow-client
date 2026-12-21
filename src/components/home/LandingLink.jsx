import ScrollReveal from "@/components/ui/ScrollReveal";
import LinkProgress from "@/components/ui/LinkProgress";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowDown, faArrowLeft, faArrowRight, faArrowUp } from "@fortawesome/free-solid-svg-icons";

const arrows = { down: faArrowDown, left: faArrowLeft, right: faArrowRight, up: faArrowUp };

export default function LandingLink({ href, children, revealDelay = 0, direction = "right", label, showProgress = false }) {
  return (
    <ScrollReveal as="span" className="inline-flex" revealDelay={revealDelay}>
      <Link href={href} className="landing-link" aria-label={label}>
        {children}
        <span aria-hidden="true"><FontAwesomeIcon icon={arrows[direction]} /></span>
        {showProgress && <LinkProgress />}
      </Link>
    </ScrollReveal>
  );
}
