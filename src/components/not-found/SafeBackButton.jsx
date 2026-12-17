"use client";

import { useRouter } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faArrowLeft } from "@fortawesome/free-solid-svg-icons";

export default function SafeBackButton() {
  const router = useRouter();

  async function goBack() {
    const navigation = window.navigation;
    const index = navigation?.currentEntry?.index;
    const previous = index > 0 ? navigation.entries()[index - 1] : null;
    const address = URL.parse(previous?.url ?? "");
    // Navigation.entries() exposes only same-origin entries. Referrer policy may hide their URLs.
    if (navigation?.canGoBack && previous &&
        (!previous.url || (address?.origin === window.location.origin && address.href !== window.location.href))) {
      try {
        await navigation.traverseTo(previous.key).finished;
        return;
      } catch {
        // The history entry might have changed before navigation committed.
      }
    } else if (!navigation) {
      const referrer = URL.parse(document.referrer);
      if (referrer?.origin === window.location.origin && referrer.href !== window.location.href) {
        window.location.replace(referrer.href);
        return;
      }
    }
    router.replace("/");
  }

  return (
    <button type="button" className="lost-back" onClick={goBack}>
      <FontAwesomeIcon icon={faArrowLeft} aria-hidden="true" /> Go Back
    </button>
  );
}
