"use client";

import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowRight } from "@fortawesome/free-solid-svg-icons";

export default function LandingChatButton() {
  return (
    <span className="inline-flex" data-aos="landing-rise">
      <button type="button" className="landing-link" aria-haspopup="dialog"
        onClick={() => document.querySelector('button[aria-controls="lifeflow-chat"]')?.click()}>
        Open LifeFlow AI
        <span aria-hidden="true"><FontAwesomeIcon icon={faArrowRight} /></span>
      </button>
    </span>
  );
}
